import { NextResponse, type NextRequest } from "next/server";
import { getStats } from "@/lib/analytics/query";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  try { return NextResponse.json(await getStats(q.get("from"), q.get("to"), q.get("group"), q.get("lifetime") === "1"), { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error("[stats]", e); return NextResponse.json({ error: "Could not read analytics storage" }, { status: 500 }); }
}
