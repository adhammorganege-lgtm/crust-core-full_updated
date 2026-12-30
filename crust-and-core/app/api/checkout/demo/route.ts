import { NextResponse, type NextRequest } from "next/server";
import { getOrder, markFailed, markPaid } from "@/lib/analytics/orders";
import { paymentsMode } from "@/lib/payments/gateway";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** TEST MODE only (never in production, never when Paymob is configured): lets you walk through the whole flow without a gateway. */
export async function POST(req: NextRequest) {
  if (paymentsMode() !== "demo") return NextResponse.json({ error: "disabled" }, { status: 403 });
  const b = await req.json().catch(() => ({})); const o = await getOrder(String(b.id ?? "")); if (!o) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (b.ok) await markPaid(o.id, { id: "demo-" + Date.now().toString(36), amountCents: Math.round(o.amount * 100), gw: "demo" }); else await markFailed(o.id);
  return NextResponse.json({ ok: true });
}
