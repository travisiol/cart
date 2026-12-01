// Vérifie la clé SP3ND sans rien acheter : crée seulement un panier (il expire seul au bout de 30 min).
// Aucune commande, aucun paiement. N'affiche jamais la clé ni le secret.
// Usage : npm run sp3nd:check            (article de test : le premier du catalogue jouets)
//         npm run sp3nd:check -- <lien Amazon>
import fs from "node:fs";

const env = {};
for (const l of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) env[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1");
}
const key = env.SP3ND_API_KEY, secret = env.SP3ND_API_SECRET;
if (!key || !secret) { console.log("SP3ND_API_KEY ou SP3ND_API_SECRET manquant dans .env.local"); process.exit(1); }
console.log("Clé lue :", key.length, "caractères · secret :", secret.length, "caractères · e-mail :", env.SP3ND_EMAIL ? "présent" : "MANQUANT");

let ship = { country: "US", postalCode: "43205" };
try { const a = JSON.parse(env.MISSION_ADDRESSES || "{}")["toy-drive"]; if (a) ship = { country: a.country, postalCode: a.postalCode }; } catch {}

const url = process.argv[2] || "https://www.amazon.com/dp/B00NHQFA1I";
const r = await fetch("https://us-central1-sp3nddotshop-prod.cloudfunctions.net/createPartnerCart", {
  method: "POST", signal: AbortSignal.timeout(20000),
  headers: { "X-API-Key": key, "X-API-Secret": secret, "Content-Type": "application/json" },
  body: JSON.stringify({ items: [{ product_url: url, quantity: 1 }], ship_to_country: ship.country, ship_to_postal_code: ship.postalCode }),
});
const j = await r.json().catch(() => ({}));
console.log("HTTP", r.status, r.ok && j?.success !== false ? "→ la clé marche" : "→ refusé");
// réponse sans rien de secret : identifiants raccourcis, montants et messages gardés
const clean = JSON.stringify(j, (k, v) => (/key|secret|token/i.test(k) ? "[masqué]" : v), 1);
console.log(clean.length > 3000 ? clean.slice(0, 3000) + "\n…" : clean);
