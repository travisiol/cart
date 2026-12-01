// Paie UNE commande SP3ND depuis le wallet opérateur, après confirmation tapée à la main.
// À lancer soi-même dans un terminal : node scripts/pay-order.mjs <order_id>
// Le montant, le mémo et le destinataire viennent de SP3ND (createPartnerTransaction) ; rien n'est inventé ici.
import fs from "node:fs";
import readline from "node:readline/promises";
import bs58 from "bs58";
import { ComputeBudgetProgram, Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction, getAssociatedTokenAddressSync } from "@solana/spl-token";

const env = {};
for (const l of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) env[m[1]] = m[2].trim();
}
const BASE = "https://us-central1-sp3nddotshop-prod.cloudfunctions.net";
const H = { "X-API-Key": env.SP3ND_API_KEY, "X-API-Secret": env.SP3ND_API_SECRET };
const USDC = new PublicKey("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
const MEMO = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const c = new Connection(env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com", "confirmed");
const kp = Keypair.fromSecretKey(bs58.decode(env.OPERATOR_SECRET));
const call = async (method, fn, body) => {
  const r = await fetch(`${BASE}/${fn}`, { method, signal: AbortSignal.timeout(30000), headers: { ...H, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, j: await r.json().catch(() => ({})) };
};
const atomic = (a) => { const [i, f = ""] = String(a).split("."); if (!/^\d+$/.test(i) || f.length > 6) throw new Error("montant invalide " + a); return BigInt(i) * 1_000_000n + BigInt((f + "000000").slice(0, 6)); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const orderId = process.argv[2];
if (!orderId) { console.log("Usage : node scripts/pay-order.mjs <order_id>"); process.exit(1); }

// 1. la commande doit être prête et pas encore payée
const g = await call("GET", `getPartnerOrder?order_id=${encodeURIComponent(orderId)}`);
const o = g.j.order ?? {};
console.log(`Commande ${o.order_number} · statut ${o.status} · ${o.pricing_status} · total ${o.total_amount ?? o.total}`);
if (!o.payment_ready || /paid|ordered|shipped|delivered/i.test(o.status ?? "")) { console.log("Pas payable maintenant : arrêt, rien n'est envoyé."); process.exit(1); }

// 2. les instructions de paiement données par SP3ND
const p = await call("POST", "createPartnerTransaction", { order_id: orderId, sender_address: kp.publicKey.toBase58() });
const { amount, currency, memo, recipient_address } = p.j;
if (p.status >= 300 || currency !== "USDC" || !memo?.includes(o.order_number) || !recipient_address) { console.log("Instructions inattendues : arrêt.", p.status, JSON.stringify(p.j)); process.exit(1); }
const amt = atomic(amount);

// 3. les soldes
const src = getAssociatedTokenAddressSync(USDC, kp.publicKey, true);
const sol = await c.getBalance(kp.publicKey);
const have = BigInt((await c.getTokenAccountBalance(src).catch(() => ({ value: { amount: "0" } }))).value.amount);
console.log(`\nWallet opérateur ${kp.publicKey.toBase58()} : ${sol / 1e9} SOL, ${Number(have) / 1e6} USDC`);
console.log(`À payer : ${amount} USDC → ${recipient_address}\nMémo : ${memo}`);
if (have < amt) { console.log("Pas assez d'USDC : arrêt."); process.exit(1); }
if (sol < 3_000_000) { console.log("Pas assez de SOL pour les frais réseau (0,003 minimum) : arrêt."); process.exit(1); }

// 4. confirmation tapée par la personne qui lance le script
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ok = (await rl.question(`\nTape PAYER pour envoyer ${amount} USDC : `)).trim();
rl.close();
if (ok !== "PAYER") { console.log("Annulé : rien n'est envoyé."); process.exit(0); }

// 5. le virement USDC exact + le mémo exact, en une transaction
const to = new PublicKey(recipient_address);
const dst = getAssociatedTokenAddressSync(USDC, to, true);
const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash("confirmed");
const tx = new Transaction({ feePayer: kp.publicKey, recentBlockhash: blockhash })
  .add(ComputeBudgetProgram.setComputeUnitLimit({ units: 120_000 }))
  .add(ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 200_000 }))
  .add(createAssociatedTokenAccountIdempotentInstruction(kp.publicKey, dst, to, USDC))
  .add(createTransferCheckedInstruction(src, USDC, dst, kp.publicKey, amt, 6))
  .add(new TransactionInstruction({ programId: MEMO, keys: [], data: Buffer.from(memo, "utf8") }));
tx.sign(kp);
const sig = await c.sendRawTransaction(tx.serialize(), { skipPreflight: false });
console.log("Envoyé :", `https://solscan.io/tx/${sig}`);
await c.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, "confirmed");
console.log("Confirmé sur Solana. On attend que SP3ND le voie…");

// 6. SP3ND voit le paiement (jusqu'à 5 min)
for (let i = 0; i < 30; i++) {
  await wait(10000);
  const s = (await call("GET", `getPartnerOrder?order_id=${encodeURIComponent(orderId)}`)).j.order ?? {};
  console.log(" ", new Date().toISOString().slice(11, 19), s.status);
  if (/paid|ordered|shipped|delivered/i.test(s.status ?? "")) { console.log(`\nPayé. Commande ${s.order_number}. Preuve : https://solscan.io/tx/${sig}`); fs.appendFileSync(new URL("../.data/paid-tests.log", import.meta.url), `${new Date().toISOString()} ${orderId} ${s.order_number} ${amount} ${sig}\n`); process.exit(0); }
}
console.log("SP3ND n'a pas encore vu le paiement : relancer getPartnerOrder plus tard, NE PAS repayer.");
