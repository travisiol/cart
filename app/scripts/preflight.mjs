// Vérification complète avant de passer en réel : réglages, Solana, wallet opérateur, SP3ND, Jupiter, missions,
// et le serveur (local par défaut, ou une adresse en ligne). Ne dépense rien, n'affiche aucun secret.
// Usage : npm run preflight            (serveur local http://localhost:3405)
//         npm run preflight -- https://<site>
import fs from "node:fs";
import bs58 from "bs58";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";

const env = {};
for (const l of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m) env[m[1]] = m[2].trim();
}
const SITE = process.argv[2] || "http://localhost:3405";
let bad = 0, warn = 0;
const ok = (t) => console.log("  OK    " + t);
const ko = (t) => { bad++; console.log("  BLOQUE " + t); };
const wa = (t) => { warn++; console.log("  ATTENTION " + t); };
const j = async (url, init) => { const r = await fetch(url, { signal: AbortSignal.timeout(30000), ...init }); return { status: r.status, body: await r.json().catch(() => ({})) }; };

console.log("\n1. Réglages");
for (const k of ["FEE_MASTER_SEED", "CRON_SECRET", "OPERATOR_SECRET", "SP3ND_API_KEY", "SP3ND_API_SECRET", "SP3ND_EMAIL", "MISSION_ADDRESSES"]) env[k] ? ok(k) : ko(k + " manquant");
console.log("  ORDER_MODE = " + (env.ORDER_MODE || "simulate") + (env.ORDER_MODE === "live" ? " (paie pour de vrai)" : " (ne paie rien)"));
env.PLATFORM_WALLET ? ok("PLATFORM_WALLET (part de Cart)") : wa("PLATFORM_WALLET vide : la part de 1 % reste sur le wallet du coin (aucune perte, juste pas prélevée)");
env.CART_MINT ? ok("CART_MINT") : wa("CART_MINT vide : à remplir quand $CART est lancé");
env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN ? ok("Upstash (base en ligne)") : wa("Upstash absent : normal en local (fichiers .data/), obligatoire en ligne");

console.log("\n2. Solana et wallet opérateur");
const c = new Connection(env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com", "confirmed");
try {
  const op = Keypair.fromSecretKey(bs58.decode(env.OPERATOR_SECRET)).publicKey;
  const sol = (await c.getBalance(op)) / 1e9;
  ok(`RPC répond · opérateur ${op.toBase58()}`);
  sol >= 0.05 ? ok(`${sol} SOL pour les frais réseau`) : wa(`${sol} SOL : envoyer ~0,1 SOL avant le mode réel (il ouvre les wallets de frais et déclenche les distributions pump.fun)`);
} catch (e) { ko("Solana : " + e.message); }

console.log("\n3. SP3ND");
try {
  const ship = JSON.parse(env.MISSION_ADDRESSES)["toy-drive"];
  ship?.address1 && ship.postalCode ? ok(`adresse de la mission jouets (${ship.city} ${ship.postalCode})`) : ko("adresse de la mission jouets incomplète");
  const r = await j("https://us-central1-sp3nddotshop-prod.cloudfunctions.net/createPartnerCart", {
    method: "POST", headers: { "X-API-Key": env.SP3ND_API_KEY, "X-API-Secret": env.SP3ND_API_SECRET, "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ product_url: "https://www.amazon.com/dp/B07P6MZPK3", quantity: 1 }], ship_to_country: ship.country, ship_to_postal_code: ship.postalCode }),
  });
  r.status === 201 && r.body.cart?.payment_ready ? ok(`clé acceptée · panier test prêt à payer ($${r.body.cart.total_amount})`) : ko(`SP3ND a répondu ${r.status} ${r.body.code ?? ""}`);
} catch (e) { ko("SP3ND : " + e.message); }

console.log("\n4. Jupiter (échange SOL → USDC)");
try {
  const base = env.JUPITER_API_KEY ? "https://api.jup.ag" : "https://lite-api.jup.ag";
  const r = await j(`${base}/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=100000000&slippageBps=100`, { headers: env.JUPITER_API_KEY ? { "x-api-key": env.JUPITER_API_KEY } : {} });
  r.status === 200 && r.body.outAmount ? ok(`devis : 0,1 SOL → ${(Number(r.body.outAmount) / 1e6).toFixed(2)} USDC`) : ko(`Jupiter a répondu ${r.status}`);
} catch (e) { ko("Jupiter : " + e.message); }

console.log(`\n5. Serveur (${SITE})`);
try {
  for (const p of ["/", "/list", "/docs", "/orders", "/coins"]) { const r = await fetch(SITE + p, { signal: AbortSignal.timeout(30000) }); r.status === 200 ? ok(`page ${p}`) : ko(`page ${p} : ${r.status}`); }
  const m = await j(SITE + "/api/missions");
  const toy = (m.body.missions ?? []).find((x) => x.id === "toy-drive");
  toy?.ready ? ok(`mission jouets ouverte (${toy.items.length} jouets)`) : ko("mission jouets pas ouverte");
  const s = await j(SITE + "/api/status");
  s.status === 200 ? ok(`agent : mode ${s.body.mode}, ${s.body.coins} coin(s) actif(s), dernier passage ${s.body.lastRunAt ? new Date(s.body.lastRunAt).toISOString().slice(0, 16) + " UTC" : "jamais"}`) : ko("/api/status : " + s.status);
  const cron = await fetch(SITE + "/api/cron/hour", { signal: AbortSignal.timeout(30000) });
  cron.status === 401 ? ok("le robot refuse un appel sans CRON_SECRET") : ko(`/api/cron/hour sans secret a répondu ${cron.status}`);
} catch (e) { ko("serveur : " + e.message); }

console.log(`\n${bad ? bad + " point(s) bloquant(s)" : "Rien de bloquant"} · ${warn} point(s) d'attention\n`);
process.exit(bad ? 1 : 0);
