import "server-only";
import fs from "node:fs";
import path from "node:path";
import { IS_PROD } from "./config";

/**
 * Stockage clé → valeur (repris de Payday).
 * En ligne : Upstash Redis (REST). En local sans Upstash : fichiers JSON dans .data/.
 */
const URL_ = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)?.trim();
const TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)?.trim();
export const HAS_DB = !!(URL_ && TOKEN);

async function redis(cmd: (string | number)[]) {
  const r = await fetch(URL_!, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd), cache: "no-store" });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return (await r.json()).result;
}

const DIR = path.join(process.cwd(), ".data");
const file = (k: string) => path.join(DIR, k.replace(/[^a-zA-Z0-9_-]/g, "_") + ".json");

function assertUsable() {
  if (!HAS_DB && IS_PROD) throw new Error("Base de données manquante (UPSTASH_REDIS_REST_URL / TOKEN)");
}

export async function get<T>(k: string): Promise<T | null> {
  assertUsable();
  if (HAS_DB) { const v = await redis(["GET", k]); return v ? JSON.parse(v) : null; }
  try { return JSON.parse(fs.readFileSync(file(k), "utf8")); } catch { return null; }
}

/** Plusieurs clés en un seul aller-retour (MGET) : le registre lit jusqu'à 2 000 commandes d'un coup. */
export async function mget<T>(keys: string[]): Promise<(T | null)[]> {
  if (!keys.length) return [];
  assertUsable();
  if (HAS_DB) {
    const out: (T | null)[] = [];
    for (let i = 0; i < keys.length; i += 500) {
      const vs: (string | null)[] = (await redis(["MGET", ...keys.slice(i, i + 500)])) ?? [];
      out.push(...vs.map((v) => (v ? (JSON.parse(v) as T) : null)));
    }
    return out;
  }
  return Promise.all(keys.map((k) => get<T>(k)));
}

export async function set(k: string, v: unknown, ttlSec?: number) {
  assertUsable();
  if (HAS_DB) { await redis(ttlSec ? ["SET", k, JSON.stringify(v), "EX", ttlSec] : ["SET", k, JSON.stringify(v)]); return; }
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(file(k), JSON.stringify(v, null, 1));
}

/** Pose k seulement s'il n'existe pas encore. true = posé. Sert de verrou (un seul tour du robot à la fois). */
export async function claim(k: string, v: string, ttlSec: number): Promise<boolean> {
  assertUsable();
  if (HAS_DB) return (await redis(["SET", k, v, "NX", "EX", ttlSec])) === "OK";
  fs.mkdirSync(DIR, { recursive: true });
  try {
    const f = file(k);
    if (fs.existsSync(f) && Date.now() - fs.statSync(f).mtimeMs > ttlSec * 1000) fs.unlinkSync(f);
    fs.writeFileSync(f, JSON.stringify(v), { flag: "wx" }); return true;
  } catch { return false; }
}

export async function release(k: string) {
  if (HAS_DB) { await redis(["DEL", k]); return; }
  try { fs.unlinkSync(file(k)); } catch {}
}

/** Liste ordonnée (la plus récente en tête), bornée à max éléments. */
export async function push(list: string, id: string, max = 500) {
  if (HAS_DB) { await redis(["LPUSH", list, id]); await redis(["LTRIM", list, 0, max - 1]); return; }
  const l = (await get<string[]>(list)) ?? []; l.unshift(id); await set(list, l.slice(0, max));
}
export async function range(list: string, n = 50): Promise<string[]> {
  if (HAS_DB) return (await redis(["LRANGE", list, 0, n - 1])) ?? [];
  return ((await get<string[]>(list)) ?? []).slice(0, n);
}
