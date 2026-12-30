import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, adminEnabled, checkPassword, makeToken } from "@/lib/admin-auth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const tries = new Map<string, [number, number]>();
export async function POST(req: NextRequest) {
  if (!adminEnabled()) return NextResponse.json({ error: "ADMIN_PASSWORD is not set" }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local", now = Date.now(); const t = tries.get(ip);
  if (t && now - t[1] < 10 * 60_000 && t[0] >= 8) return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  let pw = ""; try { pw = String((await req.json()).password ?? ""); } catch {}
  if (!(await checkPassword(pw))) { tries.set(ip, !t || now - t[1] >= 10 * 60_000 ? [1, now] : [t[0] + 1, t[1]]); return NextResponse.json({ error: "Wrong password" }, { status: 401 }); }
  tries.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(30), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 86400 });
  return res;
}
