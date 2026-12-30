import { NextResponse } from "next/server";
import { getPrices } from "@/lib/analytics/orders";
import { paymentsMode } from "@/lib/payments/gateway";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** Public: the prices customers see (set by the owner in the dashboard). Never trusted at checkout; the server recomputes the total. */
export async function GET() {
  try { return NextResponse.json({ prices: await getPrices(), currency: "EGP", mode: paymentsMode() }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { console.error("[prices]", e); return NextResponse.json({ prices: {}, currency: "EGP", mode: "off" }, { status: 500 }); }
}
