import { NextResponse } from "next/server";
import { listCoins } from "@/lib/server/coins";
import { stats } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

/** Le compteur public : coins inscrits, commandes payées, colis en route, livrés, dollars dépensés. */
export async function GET() {
  const coins = (await listCoins(1000)).filter((c) => c.activeAt).length;
  return NextResponse.json(await stats(coins), { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
