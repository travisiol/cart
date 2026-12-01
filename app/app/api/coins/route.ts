import { NextResponse } from "next/server";
import { listCoins } from "@/lib/server/coins";
import { readOrders } from "@/lib/server/orders";
import { missionById } from "@/lib/missions";

export const dynamic = "force-dynamic";

const PAID = ["paid", "ordered", "shipped", "delivered"];

/**
 * Les coins actifs (leurs frais arrivent vraiment), le plus récent en tête, avec ce qu'ils ont acheté.
 * Un coin inscrit dont les frais n'arrivent pas encore n'apparaît pas : on ne montre que ce qui tourne.
 */
export async function GET() {
  const [coins, orders] = await Promise.all([listCoins(1000), readOrders("orders", 2000)]);
  const by = new Map<string, { orders: number; spentUsd: number; delivered: number; lastAt: number; lastItem: string; lastUsd: string }>();
  for (const o of orders) {
    if (!PAID.includes(o.status)) continue;
    const s = by.get(o.mint) ?? { orders: 0, spentUsd: 0, delivered: 0, lastAt: 0, lastItem: "", lastUsd: "" };
    if (o.createdAt > s.lastAt) { s.lastItem = o.item.title; s.lastUsd = o.amountUsd; }
    s.orders++; s.spentUsd += Number(o.amountUsd) || 0; if (o.status === "delivered") s.delivered++; s.lastAt = Math.max(s.lastAt, o.createdAt);
    by.set(o.mint, s);
  }
  const out = coins.filter((c) => c.activeAt).slice(0, 500).map(({ mint, name, symbol, image, mission, createdAt, activeAt }) => {
    const s = by.get(mint) ?? { orders: 0, spentUsd: 0, delivered: 0, lastAt: 0, lastItem: "", lastUsd: "" };
    return { mint, name, symbol, image, mission, missionName: missionById(mission)?.name ?? mission, createdAt, activeAt, ...s, spentUsd: Math.round(s.spentUsd * 100) / 100 };
  });
  return NextResponse.json({ coins: out }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
