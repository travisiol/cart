import { NextResponse } from "next/server";
import { CRON_SECRET } from "@/lib/server/config";
import { runHour } from "@/lib/server/agent";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Le robot horaire. Appelé chaque heure par la tâche planifiée GitHub (.github/workflows/agent-hour.yml), avec l'en-tête Authorization: Bearer CRON_SECRET. */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  if (!CRON_SECRET || auth !== `Bearer ${CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await runHour());
  } catch (e) {
    console.error("hour", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
