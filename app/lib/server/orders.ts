import "server-only";
import { get, mget, push, range, set } from "./store";

/**
 * Une commande réelle de l'agent. Seules les commandes du mode live sont enregistrées ici et montrées dans le fil :
 * rien de simulé n'apparaît jamais en public (BRIEF : « Rien n'est simulé, jamais »).
 */
export type OrderStatus = "awaiting_review" | "waiting_funds" | "paying" | "paid" | "ordered" | "shipped" | "delivered" | "failed";
export type Order = {
  id: string; mint: string; symbol: string; coinName: string; coinImage: string; mission: string; round: string;
  item: { id: string; title: string }; byVote: boolean;
  status: OrderStatus; sp3ndOrderId: string; orderNumber: string; amountUsd: string;
  cutTx?: string; swapTx?: string; payTx?: string; tracking?: Record<string, string>;
  createdAt: number; updatedAt: number; note?: string;
};

export const OPEN: OrderStatus[] = ["awaiting_review", "waiting_funds", "paying", "paid", "ordered", "shipped"];
export const getOrderRec = (id: string) => get<Order>("order:" + id);
export async function saveOrder(o: Order, isNew = false) {
  o.updatedAt = Date.now();
  await set("order:" + o.id, o);
  if (isNew) { await push("orders", o.id, 2000); await push("orders:" + o.mint, o.id, 500); }
}
export async function readOrders(list = "orders", n = 50): Promise<Order[]> {
  const ids = await range(list, n);
  return (await mget<Order>(ids.map((id) => "order:" + id))).filter((o): o is Order => !!o);
}

/** Version publique : sans l'identifiant interne SP3ND. */
export const publicOrder = ({ sp3ndOrderId: _s, ...o }: Order) => o;

/** Compteur public : coins inscrits, commandes, colis en route, livrés, dollars dépensés. */
export async function stats(coins: number) {
  const all = await readOrders("orders", 2000);
  const paid = all.filter((o) => ["paid", "ordered", "shipped", "delivered"].includes(o.status));
  return {
    coins,
    orders: paid.length,
    onTheWay: all.filter((o) => o.status === "ordered" || o.status === "shipped").length,
    delivered: all.filter((o) => o.status === "delivered").length,
    spentUsd: Math.round(paid.reduce((s, o) => s + (Number(o.amountUsd) || 0), 0) * 100) / 100,
  };
}
