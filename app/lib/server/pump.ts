import "server-only";
import { ComputeBudgetProgram, PublicKey, TransactionMessage, VersionedTransaction, type Keypair } from "@solana/web3.js";
import { OnlinePumpSdk, PUMP_SDK, feeSharingConfigPda } from "@pump-fun/pump-sdk";
import { conn } from "./config";
import { land } from "./chain";

/**
 * Le partage des frais créateur pump.fun (doc officielle github.com/pump-fun/pump-public-docs, lue le 1er déc.) :
 * - les frais d'un coin en partage attendent chez pump.fun (courbe, pool, coffre) ; rien n'arrive tout seul ;
 * - n'importe qui peut déclencher la distribution (sweep + distribute_creator_fees_v2), qui verse la part de chaque wallet ;
 * - la répartition ne se règle qu'une fois, puis elle est verrouillée (sauf reprise du coin par sa communauté, CTO).
 */

export type Sharing =
  | { exists: false }
  | { exists: true; ourBps: number; locked: boolean; shareholders: number };

/** La répartition des frais du coin, lue sur la chaîne : notre wallet y est-il, et pour quelle part ? */
export async function readSharing(mint: string, feeWallet: string): Promise<Sharing> {
  const acc = await conn().getAccountInfo(feeSharingConfigPda(new PublicKey(mint)), "confirmed");
  if (!acc) return { exists: false };
  const cfg = PUMP_SDK.decodeSharingConfig(acc);
  const me = new PublicKey(feeWallet);
  const ours = cfg.shareholders.find((s) => s.address.equals(me));
  return { exists: true, ourBps: ours ? Number(ours.shareBps) : 0, locked: !!cfg.adminRevoked, shareholders: cfg.shareholders.length };
}

/** Ce qui attend d'être distribué pour ce coin (simulation, rien n'est envoyé). */
export async function distributable(mint: string, signer?: PublicKey): Promise<{ can: boolean; lamports: number }> {
  const r = await new OnlinePumpSdk(conn()).getMinimumDistributableFee(new PublicKey(mint), signer);
  const lamports = Number(r.distributableFees?.toString() ?? 0);
  // au moins 0,005 SOL à distribuer : en dessous, les frais réseau mangeraient la récolte
  return { can: !!r.canDistribute && lamports >= 5_000_000, lamports };
}

/** Déclenche la distribution des frais du coin (sweeps + distribution dans une seule transaction), payée par `payer`. */
export async function distribute(mint: string, payer: Keypair): Promise<string> {
  const sdk = new OnlinePumpSdk(conn());
  const { instructions } = await sdk.buildDistributeCreatorFeesInstructions(new PublicKey(mint), { payer: payer.publicKey });
  for (let attempt = 0; attempt < 3; attempt++) {
    const { blockhash, lastValidBlockHeight } = await conn().getLatestBlockhash("confirmed");
    const msg = new TransactionMessage({
      payerKey: payer.publicKey, recentBlockhash: blockhash,
      instructions: [ComputeBudgetProgram.setComputeUnitLimit({ units: 400_000 }), ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 100_000 }), ...instructions],
    }).compileToV0Message();
    const tx = new VersionedTransaction(msg);
    tx.sign([payer]);
    const sig = await land(tx.serialize(), lastValidBlockHeight);
    if (sig) return sig;
  }
  throw new Error("distribution did not land after 3 tries");
}
