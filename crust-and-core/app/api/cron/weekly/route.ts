import { NextResponse, type NextRequest } from "next/server";
import { itemsText, mailEnabled, sendMail } from "@/lib/notify";
import { getOrders } from "@/lib/analytics/orders";
import { getStats } from "@/lib/analytics/query";
import { addDays, dayKey } from "@/lib/analytics/time";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
/** Weekly summary email. Vercel Cron calls this (see vercel.json) and sends `Authorization: Bearer $CRON_SECRET`. */
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const to = dayKey(), from = addDays(to, -6); const [s, orders] = await Promise.all([getStats(from, to, "all"), getOrders(from, to)]);
  const T = s.totals, P = s.prevTotals, d = (c: number, p: number) => (p ? `${c >= p ? "▲" : "▼"} ${Math.abs(Math.round(((c - p) / p) * 100))}%` : "");
  const conf = orders.filter((o) => ["paid", "shipped", "delivered"].includes(o.st)), rev = conf.reduce((a, o) => a + o.amount, 0);
  const best = [...s.flavors].sort((a, b) => b.pieces - a.pieces)[0], src = s.sources[0];
  const html = `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.8"><h2>ملخص أسبوع Crust &amp; Core</h2><p style="color:#777">${from} → ${to}</p><ul>
    <li>الزوار الفريدون: <b>${T.visitors}</b> ${d(T.visitors, P.visitors)}</li><li>الزيارات: <b>${T.sessions}</b> ${d(T.sessions, P.sessions)}</li>
    <li>الطلبات المدفوعة: <b>${conf.length}</b>${rev ? ` · الإيراد (بدون الشحن): <b>${rev}</b> ج.م` : ""} · بدأوا الدفع ولم يكملوا: <b>${orders.filter((o) => o.st === "pending" || o.st === "failed").length}</b></li>
    ${best?.pieces ? `<li>النكهة الأكثر طلبًا: <b>${best.name}</b> (${best.pieces} قطعة)</li>` : ""}${src ? `<li>أكبر مصدر للزيارات: <b>${src.name}</b> (${src.count})</li>` : ""}</ul>
    ${orders.slice(0, 5).map((o) => `<p style="margin:0;color:#555">• ${itemsText(o.items)}</p>`).join("")}</div>`;
  const sent = await sendMail(`ملخص الأسبوع · ${T.visitors} زائر · ${conf.length} طلب مدفوع`, html);
  return NextResponse.json({ sent, mailConfigured: mailEnabled(), summary: { from, to, visitors: T.visitors, orders: conf.length, confirmed: conf.length, revenue: rev } });
}
