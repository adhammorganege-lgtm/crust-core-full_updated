import type { NextRequest } from "next/server";
import { getStats } from "@/lib/analytics/query";
import { getOrders } from "@/lib/analytics/orders";
import { itemsText } from "@/lib/notify";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const esc = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (rows: (string | number)[][]) => rows.map((r) => r.map(esc).join(",")).join("\n");
/** CSV with a BOM so Excel opens it correctly. Sections: summary, per-period rows, clicks, pages, flavors, audience. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams; const s = await getStats(q.get("from"), q.get("to"), q.get("group") ?? "day"); const t = s.totals; const orders = await getOrders(s.range.from, s.range.to);
  const out = [
    csv([["Crust & Core analytics"], ["From", s.range.from, "To", s.range.to, "Time zone", s.tz], [], ["Summary"], ["Unique visitors", t.visitors], ["Sessions", t.sessions], ["Pageviews", t.pageviews], ["Clicks", t.clicks], ["Paid orders", t.orders], ["Pieces in paid orders", t.pieces], ["Revenue (EGP, excl. shipping)", t.revenue]]),
    csv([["Period start", "Period end", "Unique visitors", "Sessions", "Pageviews", "Clicks", "Paid orders", "Pieces", "Revenue"], ...s.series.map((b) => [b.from, b.to, b.visitors, b.sessions, b.pageviews, b.clicks, b.orders, b.pieces, b.revenue])]),
    csv([["Clicked element", "Section", "Clicks"], ...s.clicks.map((c) => [c.label, c.zone, c.count])]),
    csv([["Page", "Views"], ...s.pages.map((p) => [p.name, p.count])]),
    csv([["Flavor", "Page views", "Add-to-order clicks", "Pieces in paid orders"], ...s.flavors.map((f) => [f.name, f.views, f.adds, f.pieces])]),
    csv([["Order time", "Status", "Items", "Pieces", "Amount (EGP, excl. shipping)", "Customer", "Phone", "Email", "Governorate", "Area", "Address", "Customer note", "Source", "Device"], ...orders.map((o) => [new Date(o.t).toISOString(), o.st, itemsText(o.items), o.pieces, o.amount, o.cu.name, o.cu.phone, o.cu.email, o.cu.gov, o.cu.area, o.cu.address, o.cu.note ?? "", o.src, o.dv])]),
    csv([["Traffic source", "Sessions"], ...s.sources.map((x) => [x.name, x.count])]),
  ].join("\n\n");
  return new Response("\ufeff" + out, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="crust-and-core-${s.range.from}_${s.range.to}.csv"`, "Cache-Control": "no-store" } });
}
