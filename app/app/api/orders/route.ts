import { NextResponse } from "next/server";
import { publicOrder, readOrders, type Order } from "@/lib/server/orders";
import { validMint } from "@/lib/server/coins";

export const dynamic = "force-dynamic";

/** Les groupes de statuts du registre public (/orders). */
const GROUPS: Record<string, Order["status"][]> = {
  paid: ["paid", "ordered", "shipped", "delivered"],
  way: ["ordered", "shipped"],
  delivered: ["delivered"],
  open: ["awaiting_review", "waiting_funds", "paying"],
};

/**
 * Le registre : toutes les vraies commandes de l'agent, filtrables par coin et par statut, page par page.
 * ?format=csv rend le même registre en CSV, pour le vérifier ailleurs. Rien de simulé n'y entre jamais (orders.ts).
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const coin = q.get("coin");
  if (coin && !validMint(coin)) return NextResponse.json({ error: "That isn't a Solana token address." }, { status: 400 });
  const group = GROUPS[q.get("status") ?? ""];
  const limit = Math.min(Math.max(Number(q.get("limit")) || 50, 1), 200);
  const offset = Math.max(Number(q.get("offset")) || 0, 0);

  const all = (await readOrders(coin ? "orders:" + coin : "orders", 2000)).map(publicOrder);
  const rows = group ? all.filter((o) => group.includes(o.status)) : all;

  if (q.get("format") === "csv") {
    const cols = ["createdAt", "symbol", "mint", "item", "amountUsd", "status", "orderNumber", "byVote", "payTx", "cutTx", "swapTx"] as const;
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...rows.map((o) => [new Date(o.createdAt).toISOString(), o.symbol, o.mint, o.item.title, o.amountUsd, o.status, o.orderNumber, o.byVote, o.payTx, o.cutTx, o.swapTx].map(cell).join(","))].join("\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="cart-orders.csv"', "Cache-Control": "public, s-maxage=30" } });
  }

  const paid = all.filter((o) => GROUPS.paid.includes(o.status));
  return NextResponse.json({
    total: rows.length,
    offset,
    orders: rows.slice(offset, offset + limit),
    sums: {
      orders: paid.length,
      spentUsd: Math.round(paid.reduce((s, o) => s + (Number(o.amountUsd) || 0), 0) * 100) / 100,
      onTheWay: all.filter((o) => GROUPS.way.includes(o.status)).length,
      delivered: all.filter((o) => o.status === "delivered").length,
    },
  }, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" } });
}
