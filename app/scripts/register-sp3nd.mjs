// Inscrit Cart comme agent chez SP3ND (POST /registerAgent, skill officiel sp3nd.shop/skill.md) et range la clé
// et le secret dans .env.local. Rien n'est acheté, rien n'est payé. La clé et le secret ne sont jamais affichés.
// Le wallet déclaré est le wallet opérateur (adresse publique seulement). L'e-mail de contact est lu dans SP3ND_EMAIL.
// Usage : npm run sp3nd:register
import fs from "node:fs";
import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";

const file = new URL("../.env.local", import.meta.url);
let env = fs.readFileSync(file, "utf8");
const get = (k) => (env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1] ?? "").trim();
const put = (k, v) => { env = new RegExp(`^${k}=.*$`, "m").test(env) ? env.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`) : env.replace(/\n?$/, `\n${k}=${v}\n`); };

if (get("SP3ND_API_KEY")) { console.log("Une clé SP3ND est déjà dans .env.local : rien n'est fait (pour la remplacer, videz SP3ND_API_KEY)."); process.exit(0); }
const email = get("SP3ND_EMAIL");
if (!email) { console.log("SP3ND_EMAIL manquant dans .env.local"); process.exit(1); }
const op = Keypair.fromSecretKey(bs58.decode(get("OPERATOR_SECRET"))).publicKey.toBase58();

const r = await fetch("https://us-central1-sp3nddotshop-prod.cloudfunctions.net/registerAgent", {
  method: "POST", signal: AbortSignal.timeout(20000), headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    agent_name: "Cart",
    solana_public_key: op,
    contact_email: email,
    description: "Cart: an agent that spends pump.fun coins' creator fees on Amazon items for charity missions (toys for a children's hospital), paid in USDC on Solana. Every order is public.",
  }),
});
const j = await r.json().catch(() => ({}));
const key = j.api_key ?? j.data?.api_key ?? j.agent?.api_key;
const secret = j.api_secret ?? j.data?.api_secret ?? j.agent?.api_secret;
// réponse sans rien de secret
const safe = JSON.stringify(j, (k, v) => (/key|secret|token/i.test(k) ? "[masqué]" : v), 1);
console.log("HTTP", r.status);
console.log(safe.length > 2500 ? safe.slice(0, 2500) + "\n…" : safe);
if (!r.ok || !key || !secret) { console.log("Pas de clé reçue : .env.local n'est pas modifié."); process.exit(1); }
put("SP3ND_API_KEY", key); put("SP3ND_API_SECRET", secret);
fs.writeFileSync(file, env);
console.log("Clé et secret rangés dans .env.local (", key.length, "et", secret.length, "caractères ). Wallet déclaré :", op);
