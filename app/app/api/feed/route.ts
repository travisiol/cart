import { NextResponse } from "next/server";
import { publicOrder, readOrders } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

/** Le fil en direct : les dernières vraies commandes de toute la plateforme. */
export async function GET() {
  const orders = (await readOrders("orders", 30)).map(publicOrder);
  return NextResponse.json({ orders }, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" } });
}
