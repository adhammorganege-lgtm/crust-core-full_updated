import { NextResponse, type NextRequest } from "next/server";
import { getOrder } from "@/lib/analytics/orders";
import { settle } from "@/lib/payments/gateway";
import { txFromResponse, verifyResponse } from "@/lib/payments/paymob";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** The customer's browser comes back from the gateway with signed parameters. We verify the signature and that they belong to THIS order, then settle (the webhook may do the same; it is idempotent). */
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({})); const id = String(b.id ?? ""), q: Record<string, string> = {};
  for (const [k, v] of Object.entries(b.params && typeof b.params === "object" ? b.params : {})) if (typeof v === "string" && k.length < 60) q[k] = v.slice(0, 300);
  let o = await getOrder(id); if (!o) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (q.hmac && verifyResponse(q, q.hmac)) { const tx = txFromResponse(q); if (tx.ref === id) o = (await settle(id, tx)) ?? o; }
  return NextResponse.json({ status: o.st, pieces: o.pieces, amount: o.amount });
}
