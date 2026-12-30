import { NextResponse, type NextRequest } from "next/server";
import { getConfig, getOrders, setStatus } from "@/lib/analytics/orders";
import { getFirstDay, MAX_DAYS } from "@/lib/analytics/query";
import { addDays, dayKey, isDayKey } from "@/lib/analytics/time";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, today = dayKey(); const to = isDayKey(q.get("to")) ? q.get("to")! : today; let from = isDayKey(q.get("from")) ? q.get("from")! : addDays(to, -29);
  if (q.get("lifetime") === "1") from = await getFirstDay(); if (from < addDays(today, -(MAX_DAYS - 1))) from = addDays(today, -(MAX_DAYS - 1));
  try { const [orders, config] = await Promise.all([getOrders(from, to), getConfig()]); return NextResponse.json({ orders, config }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error("[orders]", e); return NextResponse.json({ error: "storage" }, { status: 500 }); }
}
export async function PATCH(req: NextRequest) {
  const b = await req.json().catch(() => ({})); const o = await setStatus(b.id, b.status);
  return o ? NextResponse.json({ order: o }) : NextResponse.json({ error: "bad request" }, { status: 400 });
}
