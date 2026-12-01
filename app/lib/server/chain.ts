import "server-only";
import { ComputeBudgetProgram, PublicKey, Transaction, TransactionInstruction, VersionedTransaction, type Keypair } from "@solana/web3.js";
import { createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { conn, JUP_KEY, MEMO_PROGRAM, USDC_MINT } from "./config";

/** Outils Solana du robot : envoi fiable, swaps Jupiter, prix du SOL (repris de Payday et Shiny `[F-122]`), paiement USDC avec mémo. */
export const SOL_MINT = "So11111111111111111111111111111111111111112";
const JUP = JUP_KEY ? "https://api.jup.ag" : "https://lite-api.jup.ag";
const jupHeaders = (): Record<string, string> => (JUP_KEY ? { "x-api-key": JUP_KEY } : {});
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Envoie une transaction signée et la renvoie toutes les 2 s jusqu'à confirmation, ou jusqu'à expiration de son blockhash. */
export async function land(raw: Uint8Array, lastValidBlockHeight: number): Promise<string | null> {
  const c = conn();
  const sig = await c.sendRawTransaction(raw, { skipPreflight: false, maxRetries: 0 });
  for (;;) {
    await wait(2000);
    const st = (await c.getSignatureStatuses([sig])).value[0];
    if (st?.err) throw new Error("tx failed " + sig);
    if (st && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) return sig;
    if ((await c.getBlockHeight("confirmed")) > lastValidBlockHeight) return null;
    await c.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 }).catch(() => {});
  }
}

/** Transaction du robot : frais prioritaires, 3 essais avec un blockhash neuf. */
export async function sendIxs(ixs: TransactionInstruction[], kp: Keypair, cuLimit: number): Promise<string> {
  const c = conn();
  for (let attempt = 0; attempt < 3; attempt++) {
    const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash("confirmed");
    const tx = new Transaction({ feePayer: kp.publicKey, recentBlockhash: blockhash })
      .add(ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }))
      .add(ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 200_000 }))
      .add(...ixs);
    tx.sign(kp);
    const sig = await land(tx.serialize(), lastValidBlockHeight);
    if (sig) return sig;
  }
  throw new Error("transaction did not land after 3 tries");
}

export async function quote(inputMint: string, outputMint: string, amount: number) {
  const q = new URLSearchParams({ inputMint, outputMint, amount: String(Math.floor(amount)), slippageBps: "100", restrictIntermediateTokens: "true" });
  const r = await fetch(`${JUP}/swap/v1/quote?${q}`, { headers: jupHeaders(), cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`quote ${r.status}`);
  return r.json();
}

/** Swap SOL → USDC sur le wallet du coin. Renvoie la signature et le minimum garanti reçu (unités de base, 6 décimales). */
export async function swapSolToUsdc(lamports: number, kp: Keypair): Promise<{ sig: string; out: bigint }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const q = await quote(SOL_MINT, USDC_MINT, lamports);
    const s = await fetch(`${JUP}/swap/v1/swap`, {
      method: "POST", headers: { "Content-Type": "application/json", ...jupHeaders() }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ quoteResponse: q, userPublicKey: kp.publicKey.toBase58(), wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true, prioritizationFeeLamports: { priorityLevelWithMaxLamports: { maxLamports: 200_000, priorityLevel: "high" } } }),
    });
    if (!s.ok) throw new Error(`swap ${s.status}`);
    const { swapTransaction, lastValidBlockHeight } = await s.json();
    const tx = VersionedTransaction.deserialize(Buffer.from(swapTransaction, "base64"));
    tx.sign([kp]);
    const sig = await land(tx.serialize(), Number(lastValidBlockHeight) || (await conn().getBlockHeight("confirmed")) + 150);
    if (sig) return { sig, out: BigInt(q.otherAmountThreshold ?? q.outAmount) };
  }
  throw new Error("swap did not land after 3 tries");
}

let _px: { v: number; t: number } | null = null;
/** Prix du SOL en dollars (Jupiter), gardé 60 s. */
export async function solUsd(): Promise<number> {
  if (_px && Date.now() - _px.t < 60_000) return _px.v;
  const r = await fetch(`${JUP}/price/v3?ids=${SOL_MINT}`, { headers: jupHeaders(), cache: "no-store", signal: AbortSignal.timeout(6000) });
  const j = await r.json();
  const v = Number(j?.[SOL_MINT]?.usdPrice);
  if (!v) throw new Error("no SOL price");
  _px = { v, t: Date.now() };
  return v;
}

/** Solde USDC d'un wallet (unités de base). */
export async function usdcBalance(owner: PublicKey): Promise<bigint> {
  const ata = getAssociatedTokenAddressSync(new PublicKey(USDC_MINT), owner, true);
  try { return BigInt((await conn().getTokenAccountBalance(ata, "confirmed")).value.amount); } catch { return 0n; }
}

/** « 10.81 » → 10810000n, sans passer par un nombre flottant (doc SP3ND). */
export function usdcAtomic(amount: string | number): bigint {
  const [i, f = ""] = String(amount).trim().split(".");
  if (!/^\d+$/.test(i) || !/^\d*$/.test(f) || f.length > 6) throw new Error("bad USDC amount " + amount);
  return BigInt(i) * 1_000_000n + BigInt((f + "000000").slice(0, 6));
}

/** Paie un montant USDC exact vers le compte USDC de `to`, avec le mémo exact demandé (paiement d'une commande SP3ND). */
export async function payUsdcWithMemo(kp: Keypair, to: PublicKey, atomic: bigint, memo: string): Promise<string> {
  const mint = new PublicKey(USDC_MINT);
  const src = getAssociatedTokenAddressSync(mint, kp.publicKey, true);
  const dst = getAssociatedTokenAddressSync(mint, to, true);
  const ixs = [
    createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, dst, to, mint),
    createTransferCheckedInstruction(src, mint, dst, kp.publicKey, atomic, 6),
    new TransactionInstruction({ programId: new PublicKey(MEMO_PROGRAM), keys: [], data: Buffer.from(memo, "utf8") }),
  ];
  return sendIxs(ixs, kp, 120_000);
}

/** Solde d'un token (unités de base) détenu par un wallet, tous comptes confondus. Sert au poids du vote. */
export async function tokenBalance(owner: PublicKey, mint: string): Promise<bigint> {
  const r = await conn().getParsedTokenAccountsByOwner(owner, { mint: new PublicKey(mint) }, "confirmed");
  return r.value.reduce((s, a) => s + BigInt((a.account.data as { parsed?: { info?: { tokenAmount?: { amount?: string } } } }).parsed?.info?.tokenAmount?.amount ?? "0"), 0n);
}
