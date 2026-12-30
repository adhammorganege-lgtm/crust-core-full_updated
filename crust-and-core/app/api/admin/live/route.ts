import { NextResponse } from "next/server";
import { getLive } from "@/lib/analytics/query";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET() {
  try { return NextResponse.json(await getLive(), { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error("[live]", e); return NextResponse.json({ error: "Could not read analytics storage" }, { status: 500 }); }
}
