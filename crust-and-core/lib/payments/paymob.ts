import { createHmac, timingSafeEqual } from "node:crypto";
import { products } from "@/data/products";
import { getPrices } from "@/lib/analytics/orders";
import type { Order } from "@/lib/analytics/types";

/** Paymob (Accept) via the Intention API + Unified Checkout. Online payment only: we pass just the integration IDs you list, so no cash-on-delivery option can appear. */
const BASE = process.env.PAYMOB_API_BASE ?? "https://accept.paymob.com";
export const paymobConfigured = () => !!(process.env.PAYMOB_SECRET_KEY && process.env.PAYMOB_PUBLIC_KEY && process.env.PAYMOB_INTEGRATION_IDS && process.env.PAYMOB_HMAC_SECRET);

export async function createIntention(o: Order, origin: string): Promise<string> {
  const ids = process.env.PAYMOB_INTEGRATION_IDS!.split(",").map((s) => Number(s.trim())).filter(Boolean);
  const cents = Math.round(o.amount * 100), [first, ...rest] = o.cu.name.trim().split(/\s+/), last = rest.join(" ") || "NA";
  const per = Object.entries(o.items).map(([slug, q]) => ({ slug, q, name: products.find((p) => p.slug === slug)?.name ?? slug }));
  const prices = await getPrices();
  const items = per.map((x) => ({ name: `${x.name} x ${x.q}`.slice(0, 50), amount: Math.round(prices[x.slug] * 100) * x.q, description: x.name.slice(0, 100), quantity: 1 }));
  const body = { amount: cents, currency: "EGP", payment_methods: ids, items, special_reference: o.id, expiration: 3600,
    billing_data: { first_name: first, last_name: last, email: o.cu.email, phone_number: "+2" + o.cu.phone, apartment: "NA", floor: "NA", building: "NA", street: o.cu.address.slice(0, 100), city: o.cu.area.slice(0, 50), state: o.cu.gov, country: "EG" },
    customer: { first_name: first, last_name: last, email: o.cu.email }, notification_url: `${origin}/api/payments/paymob`, redirection_url: `${origin}/order/complete/${o.id}` };
  if (items.reduce((a, x) => a + x.amount, 0) !== cents) throw new Error("items do not add up to the order amount");
  const r = await fetch(`${BASE}/v1/intention/`, { method: "POST", headers: { Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`Paymob ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json(); if (!j.client_secret) throw new Error("Paymob: no client_secret");
  return `${BASE}/unifiedcheckout/?publicKey=${encodeURIComponent(process.env.PAYMOB_PUBLIC_KEY!)}&clientSecret=${encodeURIComponent(j.client_secret)}`;
}

/* ---------- HMAC (SHA-512 over 20 fields, in this exact order, no separators) ---------- */
const KEYS = ["amount_cents", "created_at", "currency", "error_occured", "has_parent_transaction", "id", "integration_id", "is_3d_secure", "is_auth", "is_capture", "is_refunded", "is_standalone_payment", "is_voided", "order.id", "owner", "pending", "source_data.pan", "source_data.sub_type", "source_data.type", "success"];
const str = (v: unknown) => (v === true ? "true" : v === false ? "false" : v == null ? "" : String(v));
function check(get: (k: string) => unknown, hmac: string) {
  const secret = process.env.PAYMOB_HMAC_SECRET; if (!secret || !hmac) return false;
  const calc = createHmac("sha512", secret).update(KEYS.map((k) => str(get(k))).join("")).digest("hex"), a = Buffer.from(calc), b = Buffer.from(hmac.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}
/** Server-to-server "Transaction Processed" callback: JSON body, nested keys. */
export const verifyProcessed = (obj: any, hmac: string) => check((k) => (k === "order.id" ? obj?.order?.id : k.startsWith("source_data.") ? obj?.source_data?.[k.slice(12)] : obj?.[k]), hmac);
/** Browser redirect "Transaction Response": flattened query params. */
export const verifyResponse = (q: Record<string, string>, hmac: string) => check((k) => (k === "order.id" ? q.order : k.startsWith("source_data.") ? q[k] ?? q[k.replace(".", "_")] : q[k]), hmac);

export type Tx = { id: string; ok: boolean; pending: boolean; amountCents: number; ref: string };
export const txFromProcessed = (obj: any): Tx => ({ id: String(obj.id), ok: obj.success === true && obj.pending === false && !obj.is_voided && !obj.is_refunded, pending: obj.pending === true, amountCents: Number(obj.amount_cents), ref: String(obj.order?.merchant_order_id ?? "") });
export const txFromResponse = (q: Record<string, string>): Tx => ({ id: String(q.id), ok: q.success === "true" && q.pending === "false" && q.is_voided !== "true" && q.is_refunded !== "true", pending: q.pending === "true", amountCents: Number(q.amount_cents), ref: String(q.merchant_order_id ?? "") });
