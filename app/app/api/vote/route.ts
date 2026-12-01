import { NextResponse } from "next/server";
import { getCoin } from "@/lib/server/coins";
import { castVote, roundOf, tally } from "@/lib/server/vote";
import { incr } from "@/lib/server/limit";

export const dynamic = "force-dynamic";

/** Voter : { mint, item, wallet, round, signature } — la signature du message « Cart vote … » par le wallet du holder. */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if ((await incr("rl:vote:" + ip, 3600)) > 120) return NextResponse.json({ error: "Too many votes from here. Wait a bit." }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const coin = await getCoin(String(b.mint ?? ""));
  if (!coin) return NextResponse.json({ error: "This coin isn't listed." }, { status: 404 });
  const r = await castVote(coin, String(b.wallet ?? ""), String(b.item ?? ""), String(b.round ?? ""), String(b.signature ?? ""));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
  return NextResponse.json({ ok: true, weight: r.weight, vote: await tally(coin, roundOf()) });
}
