"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { products, getProduct } from "@/data/products";
import { Ingredient, type Ing } from "./Art";

/** One headline ingredient story per flavor. The words come from each flavor's own description in data/products.ts. */
const STARS: { slug: string; title: string; art: [Ing, Ing] }[] = [
  { slug: "original", title: "Chocolate pieces & peanuts", art: ["chocolate", "peanut"] }, { slug: "coffee", title: "Coffee, inside the recipe", art: ["bean", "chocolate"] },
  { slug: "lotus", title: "Lotus spread & biscuit", art: ["biscuit", "toffee"] }, { slug: "pistachio", title: "Real pistachio paste", art: ["pistachio", "pistachio"] },
  { slug: "cookies-cream", title: "Oreo & white chocolate", art: ["cookie", "whitechoc"] }, { slug: "caramel", title: "Caramel, toffee & biscuit", art: ["toffee", "biscuit"] },
];
export default function IngredientRail() {
  const box = useRef<HTMLDivElement>(null), drag = useRef({ on: false, x: 0, l: 0 }); const [pct, setPct] = useState(0);
  const by = (d: number) => box.current?.scrollBy({ left: d * 400, behavior: "smooth" });
  return (<section data-zone="Ingredients" aria-labelledby="ing-h" className="relative overflow-hidden bg-[#0d0605] py-24 md:py-36">
    <div className="wrap"><p className="eyebrow">Ingredients</p>
      <h2 id="ing-h" className="extrude mt-4 !font-display !font-normal uppercase !leading-[.95] !tracking-normal text-[clamp(52px,9.5vw,150px)]">What’s inside<br />every bite</h2>
      <div className="mt-8 flex items-center gap-4"><button aria-label="Scroll ingredients back" data-track="Ingredients · back" onClick={() => by(-1)} className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-ink/40 hover:bg-ink/10"><ArrowLeft size={18} /></button>
        <button aria-label="Scroll ingredients forward" data-track="Ingredients · forward" onClick={() => by(1)} className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-ink/40 hover:bg-ink/10"><ArrowRight size={18} /></button>
        <span aria-hidden className="ms-2 h-px w-40 bg-ink/20"><span className="block h-px bg-acc transition-[width]" style={{ width: `${Math.max(12, pct * 100)}%` }} /></span><span className="hidden text-xs uppercase tracking-[.2em] text-mute sm:inline">Drag or scroll →</span></div></div>
    <div ref={box} role="region" aria-label="Ingredients, scrolls sideways" tabIndex={0} className="no-scrollbar mt-12 flex cursor-grab gap-5 overflow-x-auto px-5 pb-6 active:cursor-grabbing md:px-12 lg:px-[72px]"
      onScroll={(e) => { const el = e.currentTarget; setPct(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); }}
      onPointerDown={(e) => { if (e.pointerType !== "mouse" || !box.current) return; drag.current = { on: true, x: e.clientX, l: box.current.scrollLeft }; }}
      onPointerMove={(e) => { if (drag.current.on && box.current) box.current.scrollLeft = drag.current.l - (e.clientX - drag.current.x); }} onPointerUp={() => (drag.current.on = false)} onPointerLeave={() => (drag.current.on = false)}>
      {STARS.map((s, k) => { const p = getProduct(s.slug)!, dark = p.fg === "dark"; return (<article key={s.slug} className="relative isolate flex min-h-[540px] w-[78vw] flex-none select-none flex-col overflow-hidden rounded-[32px] p-6 sm:w-[370px]" style={{ background: p.tone, color: dark ? "#2a120a" : "#fbefdc" }}>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_45%_at_50%_38%,rgba(255,255,255,.22),transparent_70%),linear-gradient(to_bottom,transparent_60%,rgba(0,0,0,.25))]" />
        <p aria-hidden className="font-display text-[110px] leading-none" style={{ color: dark ? "rgba(90,36,16,.2)" : "rgba(0,0,0,.2)" }}>0{k + 1}</p>
        <div aria-hidden className="relative mx-auto my-2 h-[270px] w-[270px]"><div className="floater absolute left-0 top-6 w-[62%]" style={{ ["--r" as string]: "-14deg", ["--d" as string]: "7s" }}><Ingredient kind={s.art[0]} className="drop-shadow-[0_16px_18px_rgba(0,0,0,.35)]" /></div><div className="floater absolute bottom-0 right-0 w-[52%]" style={{ ["--r" as string]: "18deg", ["--d" as string]: "9s", ["--dl" as string]: "-3s" }}><Ingredient kind={s.art[1]} className="drop-shadow-[0_16px_18px_rgba(0,0,0,.35)]" /></div></div>
        <div className="mt-auto"><h3 className="!font-display !text-[30px] !font-normal uppercase !leading-[1.05] !tracking-wide">{s.title}</h3><p className="mt-2 text-sm leading-relaxed opacity-85">{p.desc}</p>
          <Link href={`/products/${p.slug}`} draggable={false} data-track={`Ingredients · ${p.short}`} className="mt-4 inline-block text-[11px] font-bold uppercase tracking-[.2em] underline underline-offset-[6px]">In the {p.short} brownie →</Link></div></article>); })}
    </div></section>);
}
void products;
