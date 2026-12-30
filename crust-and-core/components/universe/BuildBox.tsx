"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { products } from "@/data/products";
import type { Product } from "@/types";
import { addToCart, cartPieces, setQty, useCart } from "@/lib/cart";
import { money, usePrices } from "@/lib/usePrices";

/**
 * "Build your box": the brownie version of a drink customiser. Choose how many pieces of this flavor, mix in other flavors,
 * watch the box total, then check out. Everything here uses the owner's real prices; nothing is invented.
 */
export default function BuildBox({ p, dark = false, className = "" }: { p: Product; dark?: boolean; className?: string }) {
  const [qty, setQ] = useState(1); const [flash, setFlash] = useState(false); const timer = useRef<number>(0);
  const pr = usePrices(); const cart = useCart(); useEffect(() => setQ(1), [p.slug]); useEffect(() => () => clearTimeout(timer.current), []);
  const price = pr?.prices[p.slug] ?? 0, lines = Object.entries(cart), pieces = cartPieces(cart), total = lines.reduce((a, [s, q]) => a + q * (pr?.prices[s] ?? 0), 0);
  const line = dark ? "border-black/15" : "border-white/20", chip = (on: boolean) => `min-h-[38px] min-w-[44px] rounded-full px-3.5 text-sm tabular-nums transition ${on ? (dark ? "bg-[#2a120a] text-[#fbefdc]" : "bg-[#fbefdc] text-[#1b0d09]") : dark ? "bg-black/10 hover:bg-black/20" : "bg-white/15 hover:bg-white/25"}`;
  const step = `grid h-10 w-10 place-items-center rounded-full transition ${dark ? "bg-black/10 hover:bg-black/20" : "bg-white/15 hover:bg-white/25"}`;
  return (<div data-zone="Build your box" className={`${dark ? "glass-light" : "glass"} rounded-[28px] p-5 ${className}`} style={dark ? { background: "rgba(255,255,255,.42)", border: "1px solid rgba(255,255,255,.7)", backdropFilter: "blur(18px)" } : undefined}>
    <div className={`flex items-center justify-between border-b pb-3 ${line}`}><h3 className="!font-display !text-[22px] !font-normal uppercase !tracking-wide">Build your box</h3><span className="text-[10px] font-bold uppercase tracking-[.2em] opacity-70">Mix &amp; match</span></div>
    <p className="mb-2 mt-4 text-[10px] font-bold uppercase tracking-[.22em] opacity-70">Pieces of {p.short}</p>
    <div className="flex flex-wrap items-center gap-2">{[1, 2, 4, 6].map((n) => <button key={n} aria-pressed={qty === n} className={chip(qty === n)} onClick={() => setQ(n)}>{n}</button>)}
      <span className="ms-auto flex items-center gap-1"><button aria-label="One fewer piece" className={step} onClick={() => setQ(Math.max(1, qty - 1))}><Minus size={14} /></button><span className="w-7 text-center tabular-nums" aria-live="polite">{qty}</span><button aria-label="One more piece" className={step} onClick={() => setQ(Math.min(20, qty + 1))}><Plus size={14} /></button></span></div>
    <p className="mt-3 text-sm opacity-85">{price > 0 ? <>{money(price)} each · <b className="tabular-nums">{money(price * qty)}</b></> : pr ? "Price coming soon" : " "}</p>
    <button data-track={`Add · ${p.name}`} data-fn="add" disabled={!(price > 0)} onClick={() => { addToCart(p.slug, qty); setFlash(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setFlash(false), 1600); }}
      className={`mt-3 min-h-[48px] w-full rounded-full text-xs font-bold uppercase tracking-[.16em] transition disabled:opacity-40 ${dark ? "bg-[#2a120a] text-[#fbefdc] hover:bg-black" : "bg-[#fbefdc] text-[#1b0d09] hover:bg-white"}`}>{flash ? "Added to your box ✓" : `Add ${qty} to box`}</button>
    <div className={`mt-5 border-t pt-4 ${line}`}><div className="flex items-baseline justify-between"><p className="text-[10px] font-bold uppercase tracking-[.22em] opacity-70">Your box</p><p className="text-xs opacity-75">{pieces} {pieces === 1 ? "piece" : "pieces"}</p></div>
      {lines.length === 0 ? <p className="mt-2 text-sm opacity-75">Empty so far. Add a flavor, then mix in others from the bar below.</p> :
        <ul className="mt-2 max-h-[104px] space-y-1.5 overflow-auto pe-1 text-sm">{lines.map(([s, q]) => <li key={s} className="flex items-center justify-between gap-2"><span className="truncate">{products.find((x) => x.slug === s)?.short} <span className="opacity-70">×{q}</span></span>
          <span className="flex items-center gap-1.5 tabular-nums"><span className="opacity-85">{pr?.prices[s] ? money(pr.prices[s] * q) : ""}</span><button aria-label={`Remove ${s} from your box`} className="grid h-6 w-6 place-items-center rounded-full opacity-60 hover:bg-black/15 hover:opacity-100" onClick={() => setQty(s, 0)}><X size={13} /></button></span></li>)}</ul>}
      <div className="mt-3 flex items-baseline justify-between"><span className="text-sm opacity-80">Total</span><b className="font-display text-2xl tracking-wide tabular-nums">{total > 0 ? money(total) : "–"}</b></div>
      <p className="mt-1 text-[11px] leading-snug opacity-70">Shipping fees are not included.</p>
      {pieces > 0 ? <Link href="/order" data-track="Checkout from box" className={`mt-3 grid min-h-[46px] place-items-center rounded-full text-xs font-bold uppercase tracking-[.16em] ring-1 transition ${dark ? "ring-black/40 hover:bg-black/10" : "ring-white/60 hover:bg-white/15"}`}>Checkout →</Link>
        : <span aria-disabled className={`mt-3 grid min-h-[46px] place-items-center rounded-full text-xs font-bold uppercase tracking-[.16em] opacity-40 ring-1 ${dark ? "ring-black/40" : "ring-white/60"}`}>Checkout →</span>}</div>
  </div>);
}
