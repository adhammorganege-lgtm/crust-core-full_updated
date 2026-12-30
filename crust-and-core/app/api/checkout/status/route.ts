import { NextResponse, type NextRequest } from "next/server";
import { getOrder } from "@/lib/analytics/orders";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** Public status for the "thank you" page. The id is a random 64-bit value; no personal data is returned. */
export async function GET(req: NextRequest) {
  const o = await getOrder(req.nextUrl.searchParams.get("id") ?? ""); if (!o) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ status: o.st, pieces: o.pieces, amount: o.amount }, { headers: { "Cache-Control": "no-store" } });
}
