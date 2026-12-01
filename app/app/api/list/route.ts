import { NextResponse } from "next/server";
import { listCoin } from "@/lib/server/coins";
import { incr } from "@/lib/server/limit";

export const dynamic = "force-dynamic";

/** Inscrire un coin : { mint, mission } → le coin et l'adresse de son wallet de frais. */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if ((await incr("rl:list:" + ip, 3600)) > 30) return NextResponse.json({ error: "Too many tries. Wait a bit." }, { status: 429 });
  let body: { mint?: unknown; mission?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const r = await listCoin(String(body.mint ?? "").trim(), String(body.mission ?? ""));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.status });
  return NextResponse.json({ coin: r.coin, created: r.created });
}
