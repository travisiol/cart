import "server-only";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";

/** Réglages du serveur Cart, lus une fois. Voir .env.local.example. */
const env = (k: string, d = "") => (process.env[k] ?? d).trim();
const num = (k: string, d: number) => {
  const v = process.env[k];
  return v !== undefined && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : d;
};

export const IS_PROD = process.env.NODE_ENV === "production";
export const RPC_URL = env("SOLANA_RPC_URL") || "https://api.mainnet-beta.solana.com";
export const JUP_KEY = env("JUPITER_API_KEY");
/** simulate = le robot fait tout sauf payer, et rien n'apparaît dans le fil public ; live = il paie pour de vrai. */
export const ORDER_MODE: "simulate" | "live" = env("ORDER_MODE", "simulate") === "live" ? "live" : "simulate";
export const CRON_SECRET = env("CRON_SECRET");
export const FEE_MASTER_SEED = env("FEE_MASTER_SEED");

/** Part de la plateforme : 1 % des frais routés (« non c'est trop 10% tu met 1% »), 30 % pour le coin du projet. */
export const PLATFORM_BPS = 100;
export const CART_MINT = env("CART_MINT");
export const CART_PLATFORM_BPS = 3000;

export const MIN_ORDER_USD = num("MIN_ORDER_USD", 15);
export const FEE_RESERVE_LAMPORTS = Math.round(num("FEE_RESERVE_SOL", 0.02) * 1e9);

export const SP3ND = {
  base: "https://us-central1-sp3nddotshop-prod.cloudfunctions.net",
  key: env("SP3ND_API_KEY"),
  secret: env("SP3ND_API_SECRET"),
  email: env("SP3ND_EMAIL"),
};
export const HAS_SP3ND = !!(SP3ND.key && SP3ND.secret);

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const MEMO_PROGRAM = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

let _conn: Connection | null = null;
export const conn = () => (_conn ??= new Connection(RPC_URL, { commitment: "confirmed" }));

let _op: Keypair | null = null;
/**
 * Le wallet opérateur : il paie les frais réseau des distributions pump.fun et ouvre les wallets de frais
 * (0,002 SOL, sinon pump.fun refuse de leur verser quoi que ce soit). Clé créée par `npm run secrets:new`, jamais affichée `[F-117]`.
 */
export function operatorKeypair(): Keypair {
  if (_op) return _op;
  const s = env("OPERATOR_SECRET");
  if (!s) throw new Error("OPERATOR_SECRET manquant (npm run secrets:new)");
  return (_op = Keypair.fromSecretKey(bs58.decode(s)));
}

/** Où part la part de la plateforme. Jamais affichée sur le site `[F-073]`. Vide = elle reste sur le wallet du coin. */
export function platformWallet(): PublicKey | null {
  const t = env("PLATFORM_WALLET");
  return t ? new PublicKey(t) : null;
}

export type ShippingAddress = { name: string; recipient?: string; address1: string; address2?: string; city: string; state?: string; postalCode: string; country: string; phone?: string };

/** Adresses de livraison des missions (JSON dans MISSION_ADDRESSES). Jamais renvoyées par l'API publique. */
export function missionAddress(mission: string): ShippingAddress | null {
  try {
    const all = JSON.parse(env("MISSION_ADDRESSES") || "{}") as Record<string, ShippingAddress>;
    return all[mission] ?? null;
  } catch {
    return null;
  }
}
