import "server-only";
import { get, HAS_DB, set } from "./store";

/** Compteur qui expire (limite de requêtes par adresse IP). Renvoie le nouveau total. */
export async function incr(k: string, ttlSec: number): Promise<number> {
  if (HAS_DB) {
    const URL_ = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)!.trim();
    const TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)!.trim();
    const r = await fetch(URL_ + "/pipeline", {
      method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", k], ["EXPIRE", k, ttlSec, "NX"]]),
    });
    return Number((await r.json())[0]?.result ?? 0);
  }
  const cur = ((await get<{ n: number; until: number }>(k)) ?? { n: 0, until: Date.now() + ttlSec * 1000 });
  const v = cur.until < Date.now() ? { n: 1, until: Date.now() + ttlSec * 1000 } : { ...cur, n: cur.n + 1 };
  await set(k, v);
  return v.n;
}
