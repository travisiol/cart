// Vérifie une liste de produits Amazon par SP3ND (panier seulement : rien n'est acheté) :
// vrai titre, prix, livraison au code postal de la mission, prêt à payer ou non. La clé n'est jamais affichée.
// Usage : node scripts/check-items.mjs B00NHQFA1I B07P6MZPK3 …
import fs from "node:fs";

const env = {};
for (const l of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) env[m[1]] = m[2].trim();
}
const ship = JSON.parse(env.MISSION_ADDRESSES || "{}")["toy-drive"] ?? { country: "US", postalCode: "43205" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const asin of process.argv.slice(2)) {
  const url = asin.startsWith("http") ? asin : `https://www.amazon.com/dp/${asin}`;
  try {
    const r = await fetch("https://us-central1-sp3nddotshop-prod.cloudfunctions.net/createPartnerCart", {
      method: "POST", signal: AbortSignal.timeout(30000),
      headers: { "X-API-Key": env.SP3ND_API_KEY, "X-API-Secret": env.SP3ND_API_SECRET, "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ product_url: url, quantity: 1 }], ship_to_country: ship.country, ship_to_postal_code: ship.postalCode }),
    });
    const j = await r.json().catch(() => ({}));
    const c = j.cart ?? {}, it = (c.items ?? [])[0] ?? {};
    console.log([asin, r.status, it.product_title?.slice(0, 90), "$" + c.total_amount, c.pricing_status, c.payment_ready ? "READY" : "not-ready", it.amazon_shipping_delivery_text ?? "", j.code ?? j.error ?? ""].join(" | "));
  } catch (e) { console.log(asin, "ERR", e.message); }
  await wait(1500);
}
