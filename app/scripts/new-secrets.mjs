// Crée les secrets du serveur Cart dans .env.local, sans jamais les afficher `[F-117]` :
//   FEE_MASTER_SEED : la graine d'où sont dérivés les wallets de frais de chaque coin (la perdre = perdre l'accès à ces wallets)
//   CRON_SECRET     : le mot de passe du robot horaire (cron-job.org l'envoie en en-tête)
//   OPERATOR_SECRET : le wallet opérateur, qui paie les frais réseau des distributions pump.fun (seule son adresse publique s'affiche)
import crypto from "node:crypto";
import fs from "node:fs";
import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";

const FILE = new URL("../.env.local", import.meta.url);
let env = fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8") : "";
const made = [];
for (const k of ["FEE_MASTER_SEED", "CRON_SECRET"]) {
  if (new RegExp(`^${k}=.+$`, "m").test(env)) continue;
  env += (env && !env.endsWith("\n") ? "\n" : "") + `${k}=${crypto.randomBytes(32).toString("hex")}\n`;
  made.push(k);
}
if (!/^OPERATOR_SECRET=.+$/m.test(env)) {
  env += (env && !env.endsWith("\n") ? "\n" : "") + `OPERATOR_SECRET=${bs58.encode(Keypair.generate().secretKey)}\n`;
  made.push("OPERATOR_SECRET");
}
fs.writeFileSync(FILE, env);
const op = env.match(/^OPERATOR_SECRET=(.+)$/m)[1].trim();
console.log("Wallet opérateur (à approvisionner avec ~0,1 SOL depuis Phantom) :", Keypair.fromSecretKey(bs58.decode(op)).publicKey.toBase58());
console.log(made.length ? "Créés dans .env.local : " + made.join(", ") : "Déjà présents dans .env.local, rien changé.");
console.log("Ne jamais les partager. FEE_MASTER_SEED doit être copiée à l'identique dans les variables Vercel, et sauvegardée.");
