// Essai d'une commande SP3ND complète SANS payer : panier → commande (adresse de la mission) → instructions de paiement.
// On s'arrête avant tout envoi d'argent : aucune transaction n'est signée. La commande reste impayée chez SP3ND.
// Usage : node scripts/test-order.mjs [ASIN]   (par défaut : Play-Doh 10-pack, le moins cher du catalogue)
import fs from "node:fs";
import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";

const env = {};
for (const l of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) env[m[1]] = m[2].trim();
}
const BASE = "https://us-central1-sp3nddotshop-prod.cloudfunctions.net";
const H = { "X-API-Key": env.SP3ND_API_KEY, "X-API-Secret": env.SP3ND_API_SECRET };
const ship = JSON.parse(env.MISSION_ADDRESSES)["toy-drive"];
const wallet = Keypair.fromSecretKey(bs58.decode(env.OPERATOR_SECRET)).publicKey.toBase58();
const call = async (method, fn, body, extra = {}) => {
  const r = await fetch(`${BASE}/${fn}`, { method, signal: AbortSignal.timeout(30000), headers: { ...H, ...(body ? { "Content-Type": "application/json" } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, j };
};
const hide = (o) => JSON.stringify(o, (k, v) => (/key|secret|token|email|phone|address1|address2|recipient$/i.test(k) ? "[masqué]" : v), 1);

const asin = process.argv[2] || "B00JM5GW10";
const cart = await call("POST", "createPartnerCart", { items: [{ product_url: `https://www.amazon.com/dp/${asin}`, quantity: 1 }], ship_to_country: ship.country, ship_to_postal_code: ship.postalCode });
const cartId = cart.j.cart?.cart_id ?? cart.j.cart_id;
console.log("1. panier", cart.status, cartId, cart.j.cart?.items?.[0]?.product_title?.slice(0, 60), "$" + cart.j.cart?.total_amount);
if (!cartId) { console.log(hide(cart.j)); process.exit(1); }

const idem = `cart-test-${Date.now()}`;
const order = await call("POST", "createPartnerOrder", { cart_id: cartId, customer_email: env.SP3ND_EMAIL, shipping_address: ship, user_wallet: wallet, idempotency_key: idem }, { "Idempotency-Key": idem });
const o = order.j.order ?? {};
console.log("2. commande", order.status, JSON.stringify({ order_id: o.order_id, order_number: o.order_number, status: o.status, checkout_role: o.checkout_role, pricing_status: o.pricing_status, payment_ready: o.payment_ready, requires_manual_quote: o.requires_manual_quote, total: o.total_amount ?? o.total, quote_expires_at: o.quote_expires_at, shipping_options: (o.shipping_options ?? []).length }));
if (!o.order_id) { console.log(hide(order.j)); process.exit(1); }

if (o.pricing_status === "shipping_selection_required" && o.shipping_options?.length) {
  const opt = o.shipping_options[0];
  const sel = await call("POST", "selectPartnerOrderShippingOption", { order_id: o.order_id, shipping_option_id: opt.shipping_option_id });
  console.log("2b. livraison choisie", sel.status, opt.label ?? "", opt.total ?? "");
}
const now = await call("GET", `getPartnerOrder?order_id=${encodeURIComponent(o.order_id)}`);
const o2 = now.j.order ?? {};
console.log("3. état", now.status, JSON.stringify({ status: o2.status, pricing_status: o2.pricing_status, payment_ready: o2.payment_ready, total: o2.total_amount ?? o2.total }));

if (o2.payment_ready) {
  const pay = await call("POST", "createPartnerTransaction", { order_id: o.order_id, sender_address: wallet });
  console.log("4. instructions de paiement (NON payées)", pay.status, JSON.stringify({ status: pay.j.status, amount: pay.j.amount, currency: pay.j.currency, memo: pay.j.memo, recipient_address: pay.j.recipient_address, code: pay.j.code ?? pay.j.error }));
} else console.log("4. pas prêt à payer : pas de demande d'instructions");
console.log("Arrêt ici : rien n'a été signé ni envoyé.");
