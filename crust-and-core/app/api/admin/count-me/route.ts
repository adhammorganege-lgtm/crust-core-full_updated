import { NextResponse, type NextRequest } from "next/server";
export const dynamic = "force-dynamic";
/** Testing switch: while ON, the owner's own visits are counted like a customer's. */
export async function GET(req: NextRequest) { return NextResponse.json({ on: req.cookies.get("cc_cm")?.value === "1" }); }
export async function POST(req: NextRequest) {
  const on = !!(await req.json().catch(() => ({}))).on; const res = NextResponse.json({ on });
  res.cookies.set("cc_cm", on ? "1" : "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: on ? 86400 : 0 }); return res;
}
