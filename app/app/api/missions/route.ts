import { NextResponse } from "next/server";
import { MISSIONS, missionReady } from "@/lib/missions";

/** Les missions qu'un coin peut choisir (sans les adresses de livraison). */
export async function GET() {
  return NextResponse.json({ missions: MISSIONS.map((m) => ({ id: m.id, name: m.name, line: m.line, ready: missionReady(m), items: m.items.map(({ id, title, usd }) => ({ id, title, usd })) })) });
}
