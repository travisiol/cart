import "server-only";
import { PublicKey } from "@solana/web3.js";
import { bondingCurvePda, PUMP_PROGRAM_ID } from "@pump-fun/pump-sdk";
import { CART_MINT, CART_PLATFORM_BPS, conn, PLATFORM_BPS } from "./config";
import { get, mget, push, range, set } from "./store";
import { feeKeypair } from "./wallets";
import { missionById, missionReady } from "../missions";

/** Un coin inscrit : sa mission, son wallet de frais (dérivé, public) et la part de la plateforme.
 * activeAt : posé dès que de vrais frais sont routés vers Cart (part pump.fun > 0, ou SOL reçu à la main). Avant, le coin est « en attente ». */
export type Coin = { mint: string; name: string; symbol: string; image: string; mission: string; feeWallet: string; platformBps: number; createdAt: number; activeAt?: number };

export function validMint(s: unknown): s is string {
  if (typeof s !== "string" || s.length < 32 || s.length > 44) return false;
  try { new PublicKey(s); return true; } catch { return false; }
}

/** Nom, symbole et logo du coin, lus chez Jupiter (puis DexScreener en secours). Null si le coin est introuvable. */
async function readMeta(mint: string): Promise<{ name: string; symbol: string; image: string } | null> {
  try {
    const r = await fetch(`https://lite-api.jup.ag/tokens/v2/search?query=${mint}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    const t = ((await r.json()) as { id: string; name: string; symbol: string; icon?: string }[]).find((x) => x.id === mint);
    if (t) return { name: t.name, symbol: t.symbol, image: t.icon ?? "" };
  } catch {}
  try {
    const r = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    const p = ((await r.json()).pairs ?? [])[0];
    const b = p?.baseToken?.address === mint ? p.baseToken : p?.quoteToken?.address === mint ? p.quoteToken : null;
    if (b) return { name: b.name, symbol: b.symbol, image: p.info?.imageUrl ?? "" };
  } catch {}
  return null;
}

export const getCoin = (mint: string) => get<Coin>("coin:" + mint);
export async function markActive(coin: Coin) {
  if (coin.activeAt) return;
  coin.activeAt = Date.now();
  await set("coin:" + coin.mint, coin);
}
export async function listCoins(n = 200): Promise<Coin[]> {
  const ids = await range("coins", n);
  return (await mget<Coin>(ids.map((id) => "coin:" + id))).filter((c): c is Coin => !!c);
}

export type ListResult = { ok: true; coin: Coin; created: boolean } | { ok: false; error: string; status: number };

/** Inscrit un coin (ou renvoie celui déjà inscrit). La mission reste modifiable tant que le coin n'est pas actif. */
export async function listCoin(mint: string, mission: string): Promise<ListResult> {
  if (!validMint(mint)) return { ok: false, error: "That doesn't look like a Solana token address.", status: 400 };
  const m = missionById(mission);
  if (!m) return { ok: false, error: "Pick a mission.", status: 400 };
  if (!missionReady(m)) return { ok: false, error: "This mission isn't open yet.", status: 400 };
  const old = await getCoin(mint);
  if (old) {
    // tant que le dev n'a rien routé, la mission peut encore changer ; ensuite elle est fixe
    if (!old.activeAt && old.mission !== m.id) { old.mission = m.id; await set("coin:" + mint, old); }
    return { ok: true, coin: old, created: false };
  }
  // seulement les coins pump.fun : leur courbe existe sur la chaîne ET appartient au programme pump.fun
  // (n'importe qui peut envoyer du SOL à l'adresse de la courbe d'un autre token : l'existence seule ne prouve rien)
  const curve = await conn().getAccountInfo(bondingCurvePda(mint), "confirmed").catch(() => null);
  if (!curve || !curve.owner.equals(PUMP_PROGRAM_ID) || curve.data.length === 0)
    return { ok: false, error: "Only pump.fun coins can be listed. This address isn't one.", status: 400 };
  const meta = await readMeta(mint);
  if (!meta) return { ok: false, error: "We couldn't find this coin on Solana. Check the CA.", status: 404 };
  const coin: Coin = {
    mint, ...meta, mission: m.id,
    feeWallet: feeKeypair(mint).publicKey.toBase58(),
    platformBps: mint === CART_MINT ? CART_PLATFORM_BPS : PLATFORM_BPS,
    createdAt: Date.now(),
  };
  await set("coin:" + mint, coin);
  await push("coins", mint, 5000);
  return { ok: true, coin, created: true };
}
