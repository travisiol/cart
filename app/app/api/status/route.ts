import { NextResponse } from "next/server";
import { ORDER_MODE } from "@/lib/server/config";
import { get } from "@/lib/server/store";
import { listCoins } from "@/lib/server/coins";

export const dynamic = "force-dynamic";

/**
 * L'état public de l'agent : son mode, son dernier passage, le prochain, et ce qu'il a fait pour chaque coin.
 * Aucune adresse privée ni identifiant SP3ND : seulement ce que tout le monde peut vérifier sur la chaîne.
 */
type Last = { at: number; mode: string; steps: { mint: string; symbol: string; action: string; detail?: string }[] };

export async function GET() {
  const last = await get<Last>("agent:last");
  const coins = (await listCoins(1000)).filter((c) => c.activeAt).length;
  const now = Date.now();
  return NextResponse.json({
    mode: ORDER_MODE, // "live" = il paie pour de vrai ; "simulate" = tests, rien n'est payé
    coins,
    lastRunAt: last?.at ?? null,
    nextRunAt: Math.floor(now / 3600_000) * 3600_000 + 3600_000 + 2 * 60_000,
    lastRun: last ? last.steps.slice(0, 50).map(({ mint, symbol, action, detail }) => ({ mint, symbol, action, detail: action === "error" ? undefined : detail })) : [],
  }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
