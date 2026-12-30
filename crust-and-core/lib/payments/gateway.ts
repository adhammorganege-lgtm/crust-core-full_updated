import type { Order } from "@/lib/analytics/types";
import { markFailed, markPaid } from "@/lib/analytics/orders";
import { createIntention, paymobConfigured, type Tx } from "./paymob";

/**
 *  paymob -> real payments (all four PAYMOB_* variables set)
 *  demo   -> a fake pay page, ONLY outside production and only when Paymob isn't configured (so you can try the whole flow)
 *  off    -> checkout refuses (production without Paymob keys)
 */
export const paymentsMode = (): "paymob" | "demo" | "off" => (paymobConfigured() ? "paymob" : process.env.NODE_ENV !== "production" ? "demo" : "off");
/** Where to send the customer to pay. */
export async function startPayment(o: Order, origin: string): Promise<string> {
  const mode = paymentsMode(); if (mode === "paymob") return createIntention(o, origin); if (mode === "demo") return `${origin}/order/pay-demo/${o.id}`; throw new Error("payments are not configured");
}
/** Apply a verified gateway result to the order. */
export async function settle(orderId: string, tx: Tx) {
  if (tx.ok) return markPaid(orderId, { id: tx.id, amountCents: tx.amountCents, gw: "paymob" });
  if (!tx.pending) return markFailed(orderId); return null;
}
