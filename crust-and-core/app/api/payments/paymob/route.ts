import { NextResponse, type NextRequest } from "next/server";
import { settle } from "@/lib/payments/gateway";
import { txFromProcessed, verifyProcessed } from "@/lib/payments/paymob";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** Paymob "Transaction Processed" callback (server to server). Set this URL in the Paymob dashboard too if you use payment links. The signature is checked before anything is touched. */
export async function POST(req: NextRequest) {
  const hmac = req.nextUrl.searchParams.get("hmac") ?? ""; const body = await req.json().catch(() => null); const obj = body?.obj;
  if (!obj || typeof obj !== "object" || !verifyProcessed(obj, hmac)) return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  if (body.type && body.type !== "TRANSACTION") return NextResponse.json({ ok: true });
  try { const tx = txFromProcessed(obj); if (tx.ref) await settle(tx.ref, tx); } catch (e) { console.error("[paymob webhook]", e); return NextResponse.json({ error: "retry" }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
