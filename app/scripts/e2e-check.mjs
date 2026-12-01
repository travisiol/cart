// Essai de bout en bout, sans dépenser : ce qu'un dev et ses holders font, puis ce que fait le robot, sur la vraie chaîne.
// 1. inscrire un vrai coin pump.fun récent (pris dans les derniers profils DexScreener) ; 2. sa page ; 3. les refus attendus ;
// 4. un vote signé ; 5. la récolte des frais pump.fun simulée ; 6. l'échange SOL → USDC simulé. Rien n'est signé pour de vrai.
// Usage : node scripts/e2e-check.mjs   (serveur local sur http://localhost:3405)
import nacl from "tweetnacl";
import bs58 from "bs58";
import { Connection, Keypair, PublicKey, TransactionMessage, VersionedTransaction, ComputeBudgetProgram } from "@solana/web3.js";
import { OnlinePumpSdk, PUMP_SDK, feeSharingConfigPda } from "@pump-fun/pump-sdk";

const SITE = "http://localhost:3405";
const c = new Connection("https://api.mainnet-beta.solana.com", "confirmed");
let bad = 0;
const ok = (t) => console.log("  OK     " + t);
const ko = (t) => { bad++; console.log("  ÉCHEC  " + t); };
const j = async (path, body) => {
  const r = await fetch(SITE + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  return { s: r.status, b: await r.json().catch(() => ({})) };
};

// un payeur riche, seulement pour les simulations (aucune signature, aucun envoi)
const RICH = new PublicKey("2nkTRv3qxk7n2eYYjFAndReVXaV7sTF3Z9pNimvp5jcp");

console.log("\n1. Un dev inscrit son coin");
const prof = await (await fetch("https://api.dexscreener.com/token-profiles/latest/v1")).json();
const cands = prof.filter((p) => p.chainId === "solana" && /pump$/.test(p.tokenAddress)).map((p) => p.tokenAddress);
let mint = null;
for (const m of cands.slice(0, 8)) {
  const r = await j("/api/list", { mint: m, mission: "toy-drive" });
  if (r.s === 200) { mint = m; ok(`coin récent inscrit : $${r.b.coin.symbol} (${m.slice(0, 6)}…) · wallet de frais ${r.b.coin.feeWallet.slice(0, 6)}… · nouveau : ${r.b.created}`); break; }
  console.log(`  (essai ${m.slice(0, 6)}… refusé : ${r.b.error})`);
}
if (!mint) ko("aucun coin récent n'a pu être inscrit");

console.log("\n2. Sa page");
if (mint) {
  const r = await j("/api/coin/" + mint);
  r.s === 200 ? ok(`page servie · mission ${r.b.mission?.name} · actif : ${r.b.active} · partage lu sur la chaîne : ${JSON.stringify(r.b.sharing && { exists: r.b.sharing.exists, ourBps: r.b.sharing.ourBps })}`) : ko("page " + r.s);
  r.b.vote?.message?.includes("Cart vote") ? ok("message de vote prêt à signer") : ko("pas de message de vote");
  const again = await j("/api/list", { mint, mission: "toy-drive" });
  again.s === 200 && again.b.created === false ? ok("réinscription : renvoie le même coin, même wallet") : ko("réinscription " + again.s);
}

console.log("\n3. Les refus attendus");
const usdc = await j("/api/list", { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", mission: "toy-drive" });
usdc.s === 400 ? ok(`token hors pump.fun refusé : « ${usdc.b.error} »`) : ko("USDC accepté !");
const junk = await j("/api/list", { mint: "pas-une-adresse", mission: "toy-drive" });
junk.s === 400 ? ok("adresse invalide refusée") : ko("adresse invalide " + junk.s);
if (mint) {
  const shut = await j("/api/list", { mint, mission: "food-bank" });
  shut.s === 400 ? ok(`mission pas encore ouverte refusée : « ${shut.b.error} »`) : ko("mission fermée acceptée");
}

console.log("\n4. Un holder vote");
if (mint) {
  const coin = (await j("/api/coin/" + mint)).b;
  const kp = Keypair.generate(), round = coin.vote.round, item = coin.vote.items?.[0]?.id ?? "bricks";
  const msg = coin.vote.message.replace("{item}", item);
  const sig = bs58.encode(nacl.sign.detached(new TextEncoder().encode(msg), kp.secretKey));
  const v = await j("/api/vote", { mint, item, wallet: kp.publicKey.toBase58(), round, signature: sig });
  v.s >= 400 ? ok(`vote d'un wallet sans le coin, ou coin pas encore actif : refusé (« ${v.b.error} »)`) : ko("vote accepté sans tokens !");
  const forged = await j("/api/vote", { mint, item, wallet: kp.publicKey.toBase58(), round, signature: bs58.encode(new Uint8Array(64)) });
  forged.s >= 400 ? ok(`signature fausse refusée (« ${forged.b.error} »)`) : ko("signature fausse acceptée !");
}

console.log("\n5. La récolte des frais pump.fun (simulée sur la vraie chaîne)");
{
  const sdk = new OnlinePumpSdk(c);
  // un coin qui a déjà un partage des frais réglé sur pump.fun
  const tries = ["7jx6yAoM1EpShvFTeS6YsVAq9Myr3LWGapQERQgHpump", "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump", "GwjVArdwZENMLjBkHuUyRbY5hCXNgvxGeeb5Kwepump", ...(mint ? [mint] : [])];
  let done = false;
  for (const m of tries) {
    const acc = await c.getAccountInfo(feeSharingConfigPda(new PublicKey(m)));
    if (!acc) { console.log(`  (${m.slice(0, 6)}… : pas de partage réglé)`); continue; }
    const cfg = PUMP_SDK.decodeSharingConfig(acc);
    ok(`partage lu pour ${m.slice(0, 6)}… : ${cfg.shareholders.length} bénéficiaire(s), verrouillé : ${!!cfg.adminRevoked}`);
    const d = await sdk.getMinimumDistributableFee(new PublicKey(m)).catch((e) => ({ err: e.message }));
    console.log(`         frais en attente : ${d.distributableFees ? (Number(d.distributableFees.toString()) / 1e9).toFixed(6) + " SOL" : "?"} · distribuable : ${d.canDistribute}`);
    try {
      const { instructions } = await sdk.buildDistributeCreatorFeesInstructions(new PublicKey(m), { payer: RICH });
      const { blockhash } = await c.getLatestBlockhash();
      const tx = new VersionedTransaction(new TransactionMessage({ payerKey: RICH, recentBlockhash: blockhash, instructions: [ComputeBudgetProgram.setComputeUnitLimit({ units: 400_000 }), ...instructions] }).compileToV0Message());
      const sim = await c.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
      if (!sim.value.err) ok(`transaction de récolte construite et acceptée par la chaîne en simulation (${sim.value.unitsConsumed} unités)`);
      else {
        const why = (sim.value.logs ?? []).filter((l) => /Error|error|failed/.test(l)).slice(-2).join(" | ");
        console.log(`         simulation refusée par le programme : ${JSON.stringify(sim.value.err)} ${why}`);
        if (/6070|Insufficient|insufficient|minimum|0x17b6/i.test(why + JSON.stringify(sim.value.err))) ok("refus attendu (wallet pas encore ouvert ou frais trop faibles) : le robot gère ce cas (il ouvre le wallet et attend 0,005 SOL)");
        else ko("récolte refusée pour une autre raison");
      }
    } catch (e) { ko("construction de la récolte : " + e.message); }
    done = true; break;
  }
  if (!done) ko("aucun coin de test avec partage réglé");
}

console.log("\n6. L'échange SOL → USDC (simulé sur la vraie chaîne)");
try {
  const q = await (await fetch("https://lite-api.jup.ag/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=20000000&slippageBps=100&restrictIntermediateTokens=true")).json();
  const sw = await (await fetch("https://lite-api.jup.ag/swap/v1/swap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quoteResponse: q, userPublicKey: RICH.toBase58(), wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true }) })).json();
  const tx = VersionedTransaction.deserialize(Buffer.from(sw.swapTransaction, "base64"));
  const sim = await c.simulateTransaction(tx, { sigVerify: false, replaceRecentBlockhash: true });
  sim.value.err ? ko("échange refusé en simulation : " + JSON.stringify(sim.value.err)) : ok(`0,02 SOL → ${(Number(q.outAmount) / 1e6).toFixed(2)} USDC : transaction acceptée en simulation`);
} catch (e) { ko("échange : " + e.message); }

console.log(`\n${bad ? bad + " échec(s)" : "Tout est passé"}\n`);
process.exit(bad ? 1 : 0);
