import "server-only";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { conn, FEE_RESERVE_LAMPORTS, HAS_SP3ND, MIN_ORDER_USD, missionAddress, operatorKeypair, ORDER_MODE, platformWallet } from "./config";
import { distributable, distribute, readSharing } from "./pump";
import { payUsdcWithMemo, sendIxs, solUsd, swapSolToUsdc, usdcAtomic, usdcBalance } from "./chain";
import { listCoins, markActive, type Coin } from "./coins";
import { claim, push, release, set } from "./store";
import { feeKeypair } from "./wallets";
import { prevRound, winner } from "./vote";
import { OPEN, getOrderRec, readOrders, saveOrder, type Order, type OrderStatus } from "./orders";
import { missionById, missionReady } from "../missions";
import { createCart, createOrder, getOrder, paymentFor, selectShipping, Sp3ndError, type Sp3ndOrder } from "./sp3nd";

/**
 * Le robot horaire. Pour chaque coin inscrit :
 *  1. s'il a une commande en cours non payée, il essaie de la payer (une seule commande à la fois par coin) ;
 *  2. sinon il lit les frais reçus (SOL) et l'objet gagnant du vote de l'heure passée ;
 *  3. si le budget suffit : part de la plateforme, swap SOL → USDC, panier et commande SP3ND, paiement USDC avec mémo.
 * Puis il relit le statut des commandes ouvertes (payée → commandée → expédiée → livrée).
 * En mode simulate, il fait tous les calculs et s'arrête avant le premier envoi d'argent : rien n'est enregistré dans le fil public.
 */
export type Step = { mint: string; symbol: string; action: string; detail?: string };

const STATUS: Record<string, OrderStatus> = { "Awaiting Review": "awaiting_review", "Ready for Payment": "waiting_funds", Paid: "paid", Ordered: "ordered", Shipped: "shipped", Delivered: "delivered", Cancelled: "failed", Refunded: "failed" };

export async function runHour(): Promise<{ mode: string; steps: Step[]; refreshed: number }> {
  if (!(await claim("lock:hour", String(Date.now()), 50 * 60))) return { mode: ORDER_MODE, steps: [{ mint: "-", symbol: "-", action: "skipped", detail: "another run is in progress" }], refreshed: 0 };
  try {
    const steps: Step[] = [];
    for (const coin of await listCoins(1000)) {
      try { steps.push(await processCoin(coin)); }
      catch (e) { steps.push({ mint: coin.mint, symbol: coin.symbol, action: "error", detail: (e as Error).message }); }
    }
    const refreshed = await refreshOpen();
    await set("agent:last", { at: Date.now(), mode: ORDER_MODE, steps });
    return { mode: ORDER_MODE, steps, refreshed };
  } finally {
    await release("lock:hour");
  }
}

async function processCoin(coin: Coin): Promise<Step> {
  const s = (action: string, detail?: string): Step => ({ mint: coin.mint, symbol: coin.symbol, action, detail });
  const kp = feeKeypair(coin.mint);
  if (kp.publicKey.toBase58() !== coin.feeWallet) return s("error", "fee wallet mismatch (FEE_MASTER_SEED changed?)");

  // 0. récolter les frais : pump.fun les garde jusqu'à ce que quelqu'un déclenche la distribution
  let collected = "";
  const sh = await readSharing(coin.mint, coin.feeWallet).catch(() => null);
  if (sh) await set("sharing:" + coin.mint, { ...sh, at: Date.now() });
  if (sh?.exists && sh.ourBps > 0) {
    await markActive(coin);
    if (ORDER_MODE === "live") {
      const op = operatorKeypair();
      // le wallet du coin doit exister sur la chaîne pour recevoir sa part (sinon pump.fun refuse, erreur 6070)
      if ((await conn().getBalance(kp.publicKey, "confirmed")) < 1_000_000)
        await sendIxs([SystemProgram.transfer({ fromPubkey: op.publicKey, toPubkey: kp.publicKey, lamports: 2_000_000 })], op, 20_000);
      const d = await distributable(coin.mint, op.publicKey).catch(() => null);
      if (d?.can) collected = ` · fees collected (${(await distribute(coin.mint, op)).slice(0, 8)}…)`;
    } else {
      const d = await distributable(coin.mint).catch(() => null);
      if (d?.can) collected = ` · would collect ${(d.lamports / 1e9).toFixed(4)} SOL (shared)`;
    }
  }

  // 1. une commande ouverte non payée passe d'abord
  const open = (await readOrders("orders:" + coin.mint, 5)).find((o) => o.status === "awaiting_review" || o.status === "waiting_funds");
  if (open) return s("retry-payment", await tryPay(open, coin));

  // 2. le budget et l'objet gagnant
  const lamports = await conn().getBalance(kp.publicKey, "confirmed");
  const spendable = Math.max(0, lamports - FEE_RESERVE_LAMPORTS);
  if (spendable > 0) await markActive(coin); // du SOL envoyé à la main compte aussi
  const px = await solUsd();
  const usdcHave = Number(await usdcBalance(kp.publicKey)) / 1e6;
  const solUsdNet = (spendable / 1e9) * px * (1 - coin.platformBps / 10000);
  const budget = solUsdNet + usdcHave;
  const round = prevRound();
  const m = missionById(coin.mission);
  if (!m || !missionReady(m)) return s("waiting", `mission ${coin.mission} isn't open yet: fees stay on the coin's wallet${collected}`);
  const w = await winner(coin, round);
  if (!w) return s("no-items", "mission has no catalog");
  const need = Math.max(MIN_ORDER_USD, w.item.usd * 1.25); // marge pour la livraison et les taxes
  if (budget < need) return s("saving", `$${budget.toFixed(2)} of ~$${need.toFixed(2)} for ${w.item.title}${collected}`);
  if (!w.item.url) return s("blocked", `${w.item.title} has no product link yet`);
  const ship = missionAddress(coin.mission);
  if (!ship) return s("blocked", `no shipping address for mission ${coin.mission}`);
  if (!HAS_SP3ND) return s("blocked", "SP3ND keys missing");
  if (ORDER_MODE !== "live") {
    await push("simlog", JSON.stringify({ at: Date.now(), mint: coin.mint, item: w.item.title, budget }), 200);
    return s("would-order", `${w.item.title} · budget $${budget.toFixed(2)} (simulate: nothing sent)`);
  }

  // 3. une seule commande par coin et par heure, même si le robot est relancé
  const id = `${coin.mint.slice(0, 8)}-${round}`;
  if (await getOrderRec(id)) return s("already-ordered", id);
  if (!(await claim(`ordering:${id}`, "1", 30 * 86400))) return s("already-ordering", id);

  let cutTx: string | undefined, swapTx: string | undefined;
  const pw = platformWallet();
  const cut = Math.floor((spendable * coin.platformBps) / 10000);
  if (pw && cut > 5000) cutTx = await sendIxs([SystemProgram.transfer({ fromPubkey: kp.publicKey, toPubkey: pw, lamports: cut })], kp, 20_000);
  const toSwap = spendable - (pw ? cut : 0);
  if (toSwap > 5_000_000) swapTx = (await swapSolToUsdc(toSwap, kp)).sig;

  const cartId = await createCart(w.item.url, ship);
  const o = await createOrder(cartId, ship, kp.publicKey.toBase58(), `cart-${id}`);
  const rec: Order = {
    id, mint: coin.mint, symbol: coin.symbol, coinName: coin.name, coinImage: coin.image, mission: coin.mission, round,
    item: { id: w.item.id, title: w.item.title }, byVote: w.byVote,
    status: "awaiting_review", sp3ndOrderId: o.order_id, orderNumber: o.order_number, amountUsd: "",
    cutTx, swapTx, createdAt: Date.now(), updatedAt: Date.now(),
  };
  await saveOrder(rec, true);
  return s("ordered", `${w.item.title} · ${o.order_number} · ${await tryPay(rec, coin, o)}`);
}

/** Paie une commande si SP3ND la dit prête. Jamais deux paiements pour une même commande. */
async function tryPay(rec: Order, coin: Coin, fresh?: Sp3ndOrder): Promise<string> {
  const kp = feeKeypair(coin.mint);
  let o = fresh ?? (await getOrder(rec.sp3ndOrderId));
  if (!o.selected_shipping_option && o.shipping_options?.length) {
    const cheapest = [...o.shipping_options].sort((a, b) => Number(a.total ?? 1e9) - Number(b.total ?? 1e9))[0];
    await selectShipping(o.order_id, cheapest.shipping_option_id);
    o = await getOrder(o.order_id);
  }
  if (!o.payment_ready) { rec.status = "awaiting_review"; await saveOrder(rec); return "waiting for SP3ND's quote"; }
  const pay = await paymentFor(o.order_id, kp.publicKey.toBase58());
  rec.amountUsd = pay.amount;
  if (pay.status === "confirmed") { rec.status = "paid"; await saveOrder(rec); return "already paid"; }
  const atomic = usdcAtomic(pay.amount);
  if ((await usdcBalance(kp.publicKey)) < atomic) { rec.status = "waiting_funds"; rec.note = `needs ${pay.amount} USDC`; await saveOrder(rec); return `waiting for funds: ${pay.amount} USDC`; }
  if (!(await claim(`paying:${o.order_id}`, "1", 30 * 86400))) return "payment already sent";
  rec.status = "paying"; await saveOrder(rec);
  rec.payTx = await payUsdcWithMemo(kp, new PublicKey(pay.recipient_address), atomic, pay.memo);
  rec.note = undefined; await saveOrder(rec);
  return `paid ${pay.amount} USDC`;
}

/** Relit le statut des commandes ouvertes chez SP3ND. */
async function refreshOpen(): Promise<number> {
  let n = 0;
  for (const rec of await readOrders("orders", 300)) {
    if (!OPEN.includes(rec.status) || rec.status === "awaiting_review" || rec.status === "waiting_funds") continue;
    try {
      const o = await getOrder(rec.sp3ndOrderId);
      const st = STATUS[o.status];
      const tracking = Object.fromEntries(Object.entries(o).filter(([k, v]) => /track|carrier/i.test(k) && typeof v === "string" && v)) as Record<string, string>;
      if ((st && st !== rec.status) || Object.keys(tracking).length) {
        if (st) rec.status = st;
        if (Object.keys(tracking).length) rec.tracking = tracking;
        await saveOrder(rec); n++;
      }
    } catch (e) {
      if (e instanceof Sp3ndError && e.code === "RATE_LIMITED") break;
    }
  }
  return n;
}
