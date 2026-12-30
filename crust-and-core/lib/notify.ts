import { products } from "@/data/products";
import type { Order } from "@/lib/analytics/types";
/** Optional email through Resend (https://resend.com, free tier). Needs RESEND_API_KEY and OWNER_EMAIL. Never throws. */
export const mailEnabled = () => !!(process.env.RESEND_API_KEY && process.env.OWNER_EMAIL);
export async function sendMail(subject: string, html: string) {
  if (!mailEnabled()) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM ?? "Crust & Core <onboarding@resend.dev>", to: [process.env.OWNER_EMAIL], subject, html }), signal: AbortSignal.timeout(4000) });
    return r.ok;
  } catch { return false; }
}
export const itemsText = (items: Record<string, number>) => Object.entries(items).map(([s, q]) => `${products.find((p) => p.slug === s)?.name ?? s} × ${q}`).join("، ");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Sent when a payment is confirmed: everything you need to prepare and ship the order. */
export const notifyOrder = (o: Order) => sendMail(`طلب جديد مدفوع · ${o.amount} ج.م`, `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.8"><h2>طلب جديد مدفوع ✅</h2><p><b>${esc(itemsText(o.items))}</b><br>المبلغ المدفوع: <b>${o.amount} ج.م</b> (بدون مصاريف الشحن)</p>
  <p><b>العميل:</b> ${esc(o.cu.name)}<br><b>الهاتف:</b> ${esc(o.cu.phone)}<br><b>العنوان:</b> ${esc(o.cu.gov)} - ${esc(o.cu.area)} - ${esc(o.cu.address)}${o.cu.note ? `<br><b>ملاحظة:</b> ${esc(o.cu.note)}` : ""}</p>
  <p style="color:#777">المصدر: ${esc(o.src)} · ${esc(o.dv)}</p></div>`);
