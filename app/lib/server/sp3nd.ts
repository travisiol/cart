import "server-only";
import { SP3ND, type ShippingAddress } from "./config";

/**
 * Client de l'API partenaire SP3ND (paie les commandes Amazon en USDC sur Solana).
 * D'après la doc lue le 30 nov. (TECHNIQUE_SP3ND.md) : à revérifier à la première vraie commande.
 * Le serveur SP3ND décide de tous les montants : on ne paie que ce que createPartnerTransaction renvoie.
 */
export class Sp3ndError extends Error {
  constructor(public code: string, public status: number, msg: string) { super(msg); }
}

async function call<T>(method: "GET" | "POST", fn: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> {
  const r = await fetch(`${SP3ND.base}/${fn}`, {
    method, cache: "no-store", signal: AbortSignal.timeout(20000),
    headers: { "X-API-Key": SP3ND.key, "X-API-Secret": SP3ND.secret, ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j?.success === false) {
    const code = String(j?.code ?? j?.error?.code ?? j?.error ?? r.status);
    throw new Sp3ndError(code, r.status, `SP3ND ${fn} ${r.status} ${code}`);
  }
  return j as T;
}

export type Sp3ndOrder = {
  order_id: string; order_number: string; status: string; payment_ready?: boolean; pricing_status?: string;
  requires_manual_quote?: boolean; shipping_options?: { shipping_option_id: string; label?: string; total?: number | string }[];
  selected_shipping_option?: unknown; [k: string]: unknown;
};

export async function createCart(productUrl: string, ship: ShippingAddress): Promise<string> {
  const j = await call<{ cart?: { cart_id?: string }; cart_id?: string }>("POST", "createPartnerCart", {
    items: [{ product_url: productUrl, quantity: 1 }], ship_to_country: ship.country, ship_to_postal_code: ship.postalCode,
  });
  const id = j.cart?.cart_id ?? j.cart_id;
  if (!id) throw new Sp3ndError("NO_CART_ID", 500, "SP3ND createPartnerCart: no cart_id");
  return id;
}

export async function createOrder(cartId: string, ship: ShippingAddress, wallet: string, idempotencyKey: string): Promise<Sp3ndOrder> {
  const j = await call<{ order: Sp3ndOrder }>("POST", "createPartnerOrder", {
    cart_id: cartId, customer_email: SP3ND.email, shipping_address: ship, user_wallet: wallet, idempotency_key: idempotencyKey,
  }, { "Idempotency-Key": idempotencyKey });
  return j.order;
}

export async function getOrder(orderId: string): Promise<Sp3ndOrder> {
  return (await call<{ order: Sp3ndOrder }>("GET", `getPartnerOrder?order_id=${encodeURIComponent(orderId)}`)).order;
}

export async function selectShipping(orderId: string, optionId: string): Promise<void> {
  await call("POST", "selectPartnerOrderShippingOption", { order_id: orderId, shipping_option_id: optionId });
}

export type PayInstructions = { status: string; amount: string; currency: string; memo: string; recipient_address: string };
export async function paymentFor(orderId: string, sender: string): Promise<PayInstructions> {
  const j = await call<PayInstructions>("POST", "createPartnerTransaction", { order_id: orderId, sender_address: sender });
  return { ...j, amount: String(j.amount) };
}
