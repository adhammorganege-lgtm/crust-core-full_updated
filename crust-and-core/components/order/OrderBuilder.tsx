"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock, Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { products } from "@/data/products";
import { GOVERNORATES, normalizePhone, validEmail } from "@/lib/egypt";
import { context } from "@/lib/track";
import { readCart, writeCart } from "@/lib/cart";
import ShippingNotice from "./ShippingNotice";

type Mode = "paymob" | "demo" | "off";
const ERR: Record<string, string> = { payments_off: "Online ordering isn't available right now. Please try again later.", price_missing: "One of the flavors in your order isn't available to order right now.", too_many: "Too many attempts. Please wait a few minutes and try again.", gateway: "We couldn't open the payment page. Please try again in a moment.", phone: "Please enter a valid Egyptian mobile number.", email: "Please enter a valid email address.", ack: "Please confirm that you understand shipping fees are not included." };
const field = "mt-2 w-full rounded-xl bg-ink/10 p-3.5 text-ink placeholder:text-ink/35 focus:outline-none focus:ring-2 focus:ring-acc/60";
const money = (n: number) => `EGP ${Number.isInteger(n) ? n : n.toFixed(2)}`;

export default function OrderBuilder({ initial }: { initial?: string }) {
  const [q, setQ] = useState<Record<string, number>>({});
  const [prices, setPrices] = useState<Record<string, number> | null>(null); const [mode, setMode] = useState<Mode>("paymob");
  const [step, setStep] = useState<1 | 2>(1); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", phone: "", email: "", gov: "", area: "", address: "", note: "" }); const [ack, setAck] = useState(false); const [touched, setTouched] = useState(false);
  useEffect(() => { const c = readCart(); if (initial && !c[initial]) c[initial] = 1; if (Object.keys(c).length) setQ(c); }, [initial]);
  useEffect(() => { writeCart(q); }, [q]);
  useEffect(() => { fetch("/api/prices", { cache: "no-store" }).then((r) => r.json()).then((j) => { setPrices(j.prices ?? {}); setMode(j.mode ?? "off"); }).catch(() => { setPrices({}); setMode("off"); }); }, []);
  const set = (s: string, n: number) => setQ((o) => { const c = { ...o }; if (n <= 0) delete c[s]; else c[s] = Math.min(n, 20); return c; });
  const price = (slug: string) => prices?.[slug] ?? 0;
  const items = Object.entries(q).map(([slug, qty]) => ({ slug, qty })); const pieces = items.reduce((n, i) => n + i.qty, 0); const total = items.reduce((n, i) => n + i.qty * price(i.slug), 0);
  const unpriced = items.some((i) => !(price(i.slug) > 0));
  const bad = { name: f.name.trim().length < 3, phone: !normalizePhone(f.phone), email: !validEmail(f.email.trim()), gov: !f.gov, area: f.area.trim().length < 2, address: f.address.trim().length < 8 };
  const invalid = Object.values(bad).some(Boolean);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const err = (k: keyof typeof bad, msg: string) => touched && bad[k] ? <p className="mt-1.5 text-sm text-[#f4a3a3]" role="alert">{msg}</p> : null;

  async function pay() {
    setTouched(true); setError(""); if (invalid || !ack) { setError(!ack && !invalid ? ERR.ack : "Please complete the highlighted details."); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: q, customer: f, ack, ctx: context() }) });
      const j = await r.json().catch(() => ({})); if (r.ok && j.url) { location.href = j.url; return; }
      setError(ERR[j.error] ?? "Something went wrong. Please check your details and try again."); setBusy(false);
    } catch { setError("Network problem. Please check your connection and try again."); setBusy(false); }
  }

  const summary = (<aside className="h-fit rounded-3xl bg-ink/[.06] p-6 lg:sticky lg:top-28" aria-label="Order summary"><h2 className="text-3xl">Your order</h2>
    {pieces === 0 ? <div className="py-10 text-center text-mute"><ShoppingBag className="mx-auto mb-3 opacity-60" />Pick a flavor to start your order.</div> :
      <ul className="my-5 divide-y divide-ink/10"><AnimatePresence initial={false}>{items.map((it) => { const p = products.find((x) => x.slug === it.slug)!; return (<motion.li key={it.slug} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between gap-3 overflow-hidden py-3">
        <span className="min-w-0"><span className="block">{p.name}</span><span className="text-sm text-mute">{money(price(it.slug))} × {it.qty}</span></span>
        <span className="flex items-center gap-1"><b className="tabular-nums">{money(price(it.slug) * it.qty)}</b>{step === 1 && <button aria-label={`Remove ${p.name}`} data-track={`Remove · ${p.name}`} className="grid h-11 w-11 place-items-center text-mute hover:text-acc" onClick={() => set(it.slug, 0)}><Trash2 size={16} /></button>}</span></motion.li>); })}</AnimatePresence></ul>}
    <div className="flex justify-between border-t border-ink/20 py-4 text-lg"><span>Total ({pieces} {pieces === 1 ? "piece" : "pieces"})</span><b className="tabular-nums">{money(total)}</b></div>
    <p className="mb-4 text-sm text-mute">Shipping fees are not included in this total.</p>
    <ShippingNotice className="mb-5" />
    {step === 1 ? <button data-track="Continue to checkout" className="btn w-full justify-center" disabled={!pieces || unpriced || mode === "off"} onClick={() => { setStep(2); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Continue to checkout →</button> : null}
    {step === 1 && unpriced && pieces > 0 && <p className="mt-3 text-center text-xs text-[#f4a3a3]">A flavor in your order has no price yet.</p>}
    {mode === "off" && <p className="mt-3 text-center text-xs text-[#f4a3a3]">Online ordering isn&apos;t available right now.</p>}
    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-mute"><Lock size={12} />Online payment only: cards and mobile wallets. No cash on delivery.</p>
  </aside>);

  if (step === 2) return (<div data-zone="Checkout" className="grid gap-10 lg:grid-cols-[1.4fr_1fr]"><div>
    <button className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-mute hover:text-ink" onClick={() => setStep(1)} data-track="Edit order"><ArrowLeft size={16} />Edit order</button>
    {mode === "demo" && <p role="status" className="mb-6 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-[#1b0d09]">TEST MODE: no real payment will be taken. (Paymob isn&apos;t connected yet.)</p>}
    <h2 className="text-3xl">Delivery details</h2>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2"><label htmlFor="name" className="eyebrow">Full name</label><input id="name" autoComplete="name" value={f.name} onChange={up("name")} className={field} />{err("name", "Please enter your full name.")}</div>
      <div><label htmlFor="phone" className="eyebrow">Mobile number</label><input id="phone" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={f.phone} onChange={up("phone")} className={field} dir="ltr" />{err("phone", "Enter a valid Egyptian mobile number, e.g. 01012345678.")}</div>
      <div><label htmlFor="email" className="eyebrow">Email</label><input id="email" type="email" autoComplete="email" value={f.email} onChange={up("email")} className={field} dir="ltr" />{err("email", "Enter a valid email address.")}</div>
      <div><label htmlFor="gov" className="eyebrow">Governorate</label><select id="gov" value={f.gov} onChange={up("gov")} className={`${field} [color-scheme:dark]`}><option value="">Select…</option>{GOVERNORATES.map(([en, ar]) => <option key={en} value={en}>{en} — {ar}</option>)}</select>{err("gov", "Please choose your governorate.")}</div>
      <div><label htmlFor="area" className="eyebrow">City / area</label><input id="area" autoComplete="address-level2" value={f.area} onChange={up("area")} className={field} />{err("area", "Please enter your city or area.")}</div>
      <div className="sm:col-span-2"><label htmlFor="address" className="eyebrow">Full address</label><textarea id="address" rows={3} autoComplete="street-address" placeholder="Street, building number, floor, apartment, landmark" value={f.address} onChange={up("address")} className={field} />{err("address", "Please enter your full address.")}</div>
      <div className="sm:col-span-2"><label htmlFor="note" className="eyebrow">Notes (optional)</label><textarea id="note" rows={2} maxLength={300} value={f.note} onChange={up("note")} className={field} /></div></div>
    <ShippingNotice className="mt-8" />
    <label className="mt-5 flex cursor-pointer items-start gap-3 text-[15px] leading-snug"><input type="checkbox" checked={ack} onChange={(e) => { setAck(e.target.checked); setError(""); }} className="mt-1 h-5 w-5 flex-none accent-[#e8a45a]" /><span>I understand that the amount I pay now does <b>not</b> include shipping fees.<span dir="rtl" lang="ar" className="mt-1 block text-ink/75">أفهم أن المبلغ الذي أدفعه الآن لا يشمل مصاريف الشحن.</span></span></label>
    {touched && !ack && <p className="mt-2 text-sm text-[#f4a3a3]" role="alert">{ERR.ack}</p>}
    {error && <p className="mt-4 text-sm text-[#f4a3a3]" role="alert">{error}</p>}
    <button data-track="Pay now" className="btn mt-6 w-full justify-center sm:w-auto" disabled={busy || mode === "off" || unpriced} onClick={pay}>{busy ? "Opening secure payment…" : `Pay ${money(total)} →`}</button>
    <p className="mt-3 flex items-center gap-1.5 text-xs text-mute"><Lock size={12} />You&apos;ll be taken to a secure payment page. Your card details never touch our site.</p>
  </div>{summary}</div>);

  return (<div data-zone="Order page" className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
    <ul className="grid gap-4 sm:grid-cols-2">{products.map((p) => { const n = q[p.slug] ?? 0, pr = price(p.slug); return (<li key={p.slug} style={{ background: p.bg }} className="overflow-hidden rounded-2xl">
      <div className="relative aspect-[3/2]"><Image src={p.images[0]} alt={p.name} fill sizes="(max-width:640px) 100vw, 30vw" className="object-cover" /></div>
      <div className="flex items-center justify-between gap-3 p-4"><span><span className="block font-serif text-xl">{p.short}</span><span className="text-sm opacity-80">{prices === null ? " " : pr > 0 ? money(pr) : "Price soon"}</span></span>
        {n === 0 ? <button data-track={`Add · ${p.name}`} data-fn="add" disabled={!(pr > 0)} className="btn !min-h-[44px] !px-5" onClick={() => set(p.slug, 1)}>Add</button> :
          <div className="flex items-center gap-1" role="group" aria-label={`${p.name} quantity`}><button aria-label="Decrease" data-track={`Remove one · ${p.name}`} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/40" onClick={() => set(p.slug, n - 1)}><Minus size={16} /></button><span className="w-8 text-center tabular-nums" aria-live="polite">{n}</span><button aria-label="Increase" data-track={`Add · ${p.name}`} data-fn="add" className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-ink/40" onClick={() => set(p.slug, n + 1)}><Plus size={16} /></button></div>}
      </div></li>); })}</ul>{summary}</div>);
}
void Link;
