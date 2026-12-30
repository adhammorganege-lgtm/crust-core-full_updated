import { NextResponse, type NextRequest } from "next/server";
import { getConfig, setConfig } from "@/lib/analytics/orders";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({})); await setConfig(b.prices);
  return NextResponse.json({ config: await getConfig() });
}
