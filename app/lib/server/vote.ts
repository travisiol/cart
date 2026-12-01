import "server-only";
import crypto from "node:crypto";
import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { tokenBalance } from "./chain";
import { get, set } from "./store";
import { missionById, type Item } from "../missions";
import type { Coin } from "./coins";

/**
 * Le vote des holders. Un tour = une heure UTC (« 2026120114 »).
 * Chaque heure, l'agent propose 3 objets de la mission ; les holders votent en signant un message (aucune transaction).
 * Poids = solde du coin au moment du vote. À l'heure suivante, le robot commande l'objet gagnant.
 */
export const roundOf = (t = Date.now()) => new Date(t).toISOString().slice(0, 13).replace(/[-T]/g, "");
export const prevRound = (t = Date.now()) => roundOf(t - 3600_000);
export const roundEnds = (t = Date.now()) => Math.floor(t / 3600_000) * 3600_000 + 3600_000;

/** Les 3 objets proposés pour un tour : tirés du catalogue de la mission, toujours les mêmes pour un coin et un tour. */
export function proposals(coin: Coin, round: string): Item[] {
  const m = missionById(coin.mission);
  if (!m) return [];
  const orderable = m.items.filter((i) => i.url);
  const pool = orderable.length >= 3 ? orderable : m.items;
  const h = crypto.createHash("sha256").update(coin.mint + ":" + round).digest();
  return [...pool].map((it, i) => ({ it, k: h.readUInt32BE((i * 4) % 28) ^ i * 2654435761 })).sort((a, b) => a.k - b.k).slice(0, 3).map((x) => x.it);
}

type Ballot = { item: string; weight: string; at: number };
type Votes = Record<string, Ballot>; // wallet → bulletin

export const voteMessage = (mint: string, round: string, item: string) => `Cart vote\ncoin: ${mint}\nround: ${round}\nitem: ${item}`;

export async function tally(coin: Coin, round: string) {
  const items = proposals(coin, round);
  const votes = (await get<Votes>(`votes:${coin.mint}:${round}`)) ?? {};
  const w: Record<string, bigint> = Object.fromEntries(items.map((i) => [i.id, 0n]));
  for (const b of Object.values(votes)) if (b.item in w) w[b.item] += BigInt(b.weight);
  const total = Object.values(w).reduce((s, v) => s + v, 0n);
  return {
    round, endsAt: roundEnds(), voters: Object.keys(votes).length,
    items: items.map((i) => ({ ...i, url: undefined, orderable: !!i.url, share: total ? Number((w[i.id] * 10000n) / total) / 100 : 0 })),
  };
}

/** Le gagnant d'un tour fini. Sans vote, l'agent prend le premier objet commandable proposé (et le dit dans la commande). */
export async function winner(coin: Coin, round: string): Promise<{ item: Item; byVote: boolean } | null> {
  const items = proposals(coin, round);
  if (!items.length) return null;
  const votes = (await get<Votes>(`votes:${coin.mint}:${round}`)) ?? {};
  const w = new Map(items.map((i) => [i.id, 0n]));
  for (const b of Object.values(votes)) if (w.has(b.item)) w.set(b.item, w.get(b.item)! + BigInt(b.weight));
  const best = [...w.entries()].sort((a, b) => (b[1] > a[1] ? 1 : b[1] < a[1] ? -1 : 0))[0];
  if (best && best[1] > 0n) return { item: items.find((i) => i.id === best[0])!, byVote: true };
  return { item: items.find((i) => i.url) ?? items[0], byVote: false };
}

export type VoteResult = { ok: true; weight: string } | { ok: false; error: string; status: number };

/** Enregistre un vote signé. Un wallet = un bulletin par tour (il peut changer d'avis, le dernier compte). */
export async function castVote(coin: Coin, wallet: string, item: string, round: string, signature: string): Promise<VoteResult> {
  if (!coin.activeAt) return { ok: false, error: "The vote opens once this coin's dev routes fees to Cart.", status: 409 };
  if (round !== roundOf()) return { ok: false, error: "This vote has closed. Refresh to see the new one.", status: 409 };
  if (!proposals(coin, round).some((i) => i.id === item)) return { ok: false, error: "Unknown item.", status: 400 };
  let pk: PublicKey;
  try { pk = new PublicKey(wallet); } catch { return { ok: false, error: "Bad wallet address.", status: 400 }; }
  let sig: Uint8Array;
  try { sig = bs58.decode(signature); } catch { return { ok: false, error: "Bad signature.", status: 400 }; }
  const msg = new TextEncoder().encode(voteMessage(coin.mint, round, item));
  if (sig.length !== 64 || !nacl.sign.detached.verify(msg, sig, pk.toBytes())) return { ok: false, error: "The signature doesn't match this wallet.", status: 401 };
  const bal = await tokenBalance(pk, coin.mint);
  if (bal <= 0n) return { ok: false, error: `Only ${coin.symbol} holders can vote. This wallet holds none.`, status: 403 };
  const key = `votes:${coin.mint}:${round}`;
  const votes = (await get<Votes>(key)) ?? {};
  votes[wallet] = { item, weight: bal.toString(), at: Date.now() };
  await set(key, votes, 7 * 86400);
  return { ok: true, weight: bal.toString() };
}
