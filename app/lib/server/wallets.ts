import "server-only";
import crypto from "node:crypto";
import { Keypair } from "@solana/web3.js";
import { FEE_MASTER_SEED } from "./config";

/**
 * Le wallet de frais d'un coin : dérivé de FEE_MASTER_SEED et du mint, toujours le même pour un coin.
 * Aucune clé n'est stockée ni affichée `[F-117]` : on la recalcule quand le robot doit signer.
 * Perdre FEE_MASTER_SEED = perdre l'accès à tous les wallets de frais : la sauvegarder.
 */
export function feeKeypair(mint: string): Keypair {
  if (!/^[0-9a-f]{64}$/.test(FEE_MASTER_SEED)) throw new Error("FEE_MASTER_SEED manquant (npm run secrets:new)");
  const seed = crypto.createHmac("sha256", Buffer.from(FEE_MASTER_SEED, "hex")).update("cart-fee-wallet:" + mint).digest();
  return Keypair.fromSeed(seed);
}
