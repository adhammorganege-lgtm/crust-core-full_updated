import type { NextRequest } from "next/server";
import { COOKIE, verifyToken } from "@/lib/admin-auth";
import { ingest } from "@/lib/analytics/ingest";
import { isBot } from "@/lib/analytics/ua";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const done = () => new Response(null, { status: 204 });
export async function POST(req: NextRequest) {
  try {
    if (req.cookies.get("cc_cm")?.value !== "1" && (await verifyToken(req.cookies.get(COOKIE)?.value))) return done(); // the owner's own visits are not counted (unless "Count my visits" is on)
    const ua = req.headers.get("user-agent") ?? ""; if (isBot(ua)) return done();
    const text = await req.text(); if (text.length > 4000) return done();
    const h = req.headers; let city = h.get("x-vercel-ip-city") ?? h.get("cf-ipcity") ?? ""; try { city = decodeURIComponent(city); } catch {}
    await ingest(JSON.parse(text), { ua, country: h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "", city, host: h.get("host") ?? "" });
  } catch (e) { console.error("[track]", e); }
  return done(); // never make the public site wait on, or break because of, analytics
}
