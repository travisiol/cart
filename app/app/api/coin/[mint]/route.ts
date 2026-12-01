import { NextResponse } from "next/server";
import { getCoin, markActive } from "@/lib/server/coins";
import { PublicKey } from "@solana/web3.js";
import { conn, FEE_RESERVE_LAMPORTS, ORDER_MODE } from "@/lib/server/config";
import { solUsd, usdcBalance } from "@/lib/server/chain";
import { winner } from "@/lib/server/vote";
import { publicOrder, readOrders } from "@/lib/server/orders";
import { roundOf, tally, voteMessage } from "@/lib/server/vote";
import { missionById } from "@/lib/missions";
import { get, set } from "@/lib/server/store";
import { readSharing, type Sharing } from "@/lib/server/pump";

export const dynamic = "force-dynamic";

/** La page d'un coin : sa mission, son wallet de frais, le vote en cours et ses commandes. */
export async function GET(_req: Request, { params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  const coin = await getCoin(mint);
  if (!coin) return NextResponse.json({ error: "This coin isn't listed yet." }, { status: 404 });
  const round = roundOf();
  const m = missionById(coin.mission);
  const orders = (await readOrders("orders:" + mint, 50)).map(publicOrder);
  // la répartition des frais lue sur la chaîne (gardée 5 min)
  let sharing = await get<Sharing & { at: number }>("sharing:" + mint);
  if (!sharing || Date.now() - sharing.at > 300_000) {
    const fresh = await readSharing(mint, coin.feeWallet).catch(() => null);
    if (fresh) { sharing = { ...fresh, at: Date.now() }; await set("sharing:" + mint, sharing); }
  }
  if (sharing?.exists && sharing.ourBps > 0) await markActive(coin);
  // l'argent qui attend sur le wallet du coin, en dollars, et le prochain objet visé
  let funds = null;
  try {
    const pk = new PublicKey(coin.feeWallet);
    const [lamports, usdc, px] = await Promise.all([conn().getBalance(pk, "confirmed"), usdcBalance(pk), solUsd()]);
    const sol = Math.max(0, lamports - FEE_RESERVE_LAMPORTS) / 1e9;
    const usd = sol * px * (1 - coin.platformBps / 10000) + Number(usdc) / 1e6;
    const w = await winner(coin, round);
    funds = { sol, usdc: Number(usdc) / 1e6, usd: Math.round(usd * 100) / 100, next: w ? { title: w.item.title, usd: Math.round(w.item.usd * 1.25 * 100) / 100 } : null };
  } catch {}
  return NextResponse.json({
    coin, mission: m && { id: m.id, name: m.name, line: m.line }, sharing, funds, mode: ORDER_MODE, active: !!coin.activeAt,
    vote: { ...(await tally(coin, round)), message: voteMessage(mint, round, "{item}") },
    orders,
  }, { headers: { "Cache-Control": "no-store" } });
}
