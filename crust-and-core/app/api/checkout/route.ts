import { NextResponse, type NextRequest } from "next/server";
import { products } from "@/data/products";
import { GOVERNORATES, normalizePhone, validEmail } from "@/lib/egypt";
import { createOrder, getPrices, markFailed } from "@/lib/analytics/orders";
import { classifySource, isBot, parseUA } from "@/lib/analytics/ua";
import { paymentsMode, startPayment } from "@/lib/payments/gateway";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const tries = new Map<string, [number, number]>();
const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Creates an UNPAID order from validated data and returns the gateway URL. Totals are always computed here from the owner's prices. */
export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? ""; if (isBot(ua)) return bad("bad_request");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local", now = Date.now(); const t = tries.get(ip);
  if (t && now - t[1] < 10 * 60_000 && t[0] >= 10) return bad("too_many", 429); tries.set(ip, !t || now - t[1] >= 10 * 60_000 ? [1, now] : [t[0] + 1, t[1]]);
  if (paymentsMode() === "off") return bad("payments_off", 503);
  const b = await req.json().catch(() => null); if (!b || typeof b !== "object") return bad("bad_request");

  const items: Record<string, number> = {}; let pieces = 0;
  for (const [slug, q] of Object.entries(b.items && typeof b.items === "object" ? b.items : {})) { const n = Math.floor(Number(q)); if (products.some((p) => p.slug === slug) && n >= 1 && n <= 20) { items[slug] = n; pieces += n; } }
  if (!pieces || pieces > 60) return bad("items");
  const c = b.customer ?? {}, phone = normalizePhone(String(c.phone ?? "")), email = clean(c.email, 120).toLowerCase(), gov = GOVERNORATES.find(([en]) => en === c.gov)?.[0];
  const customer = { name: clean(c.name, 80), phone: phone ?? "", email, gov: gov ?? "", area: clean(c.area, 60), address: clean(c.address, 200), ...(clean(c.note, 300) ? { note: clean(c.note, 300) } : {}) };
  if (customer.name.length < 3) return bad("name"); if (!phone) return bad("phone"); if (!validEmail(email)) return bad("email"); if (!gov) return bad("gov");
  if (customer.area.length < 2) return bad("area"); if (customer.address.length < 8) return bad("address");
  if (b.ack !== true) return bad("ack"); // the customer confirmed that shipping is not included

  const prices = await getPrices(); let amount = 0;
  for (const [slug, q] of Object.entries(items)) { if (!(prices[slug] > 0)) return bad("price_missing", 409); amount += prices[slug] * q; }
  amount = Math.round(amount * 100) / 100; if (amount <= 0) return bad("items");

  const x = b.ctx ?? {}, h = req.headers, id = (s: unknown) => (typeof s === "string" && /^[a-z0-9-]{8,48}$/i.test(s) ? s : undefined);
  let city = h.get("x-vercel-ip-city") ?? h.get("cf-ipcity") ?? ""; try { city = decodeURIComponent(city); } catch {}
  const dev = parseUA(ua), place = clean(city || h.get("x-vercel-ip-country") || "", 40);
  const order = await createOrder({ items, pieces, amount, cu: customer, src: classifySource(clean(x.ref, 300), clean(x.utm, 40), h.get("host") ?? "", dev.browser), ...(clean(x.cmp, 40) ? { cmp: clean(x.cmp, 40) } : {}), dv: dev.device, city: place, ...(id(x.sid) ? { sid: id(x.sid) } : {}) });
  try { return NextResponse.json({ id: order.id, url: await startPayment(order, process.env.SITE_URL?.replace(/\/$/, "") || req.nextUrl.origin) }); }
  catch (e) { console.error("[checkout]", e); await markFailed(order.id); return bad("gateway", 502); }
}
