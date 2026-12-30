"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { products } from "@/data/products";
import type { Product } from "@/types";
import { addToCart } from "@/lib/cart";
import { money, usePrices } from "@/lib/usePrices";
import { photoMask } from "@/lib/mask";
import { Floaters } from "./Art";

function Card({ p, k, price, loaded }: { p: Product; k: number; price: number; loaded: boolean }) {
  const [added, setAdded] = useState(false), t = useRef<number>(0), dark = p.fg === "dark"; useEffect(() => () => clearTimeout(t.current), []);
  return (<motion.li initial={{ opacity: 0, y: 44 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-6%" }} transition={{ duration: 0.8, delay: (k % 3) * 0.1, ease: [0.2, 0.7, 0.2, 1] }}>
    <article className="group relative isolate flex min-h-[610px] flex-col overflow-hidden rounded-[36px] p-6 transition-transform duration-500 hover:-translate-y-1.5" style={{ background: p.tone, color: dark ? "#2a120a" : "#fbefdc" }}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_45%_at_50%_30%,rgba(255,255,255,.2),transparent_70%),linear-gradient(to_bottom,transparent_55%,rgba(0,0,0,.28))]" />
      <p aria-hidden className="pointer-events-none absolute inset-x-0 top-4 text-center font-display text-[clamp(96px,11vw,160px)] uppercase leading-none" style={{ color: dark ? "rgba(90,36,16,.15)" : "rgba(0,0,0,.2)" }}>{p.word}</p>
      <div aria-hidden className="absolute inset-0 -z-0"><Floaters kinds={p.floaters} layer="back" count={2} scale={0.6} /></div>
      <p className="relative z-10 self-end font-display text-2xl tracking-wide">{price > 0 ? money(price) : loaded ? "Soon" : " "}</p>
      <div className="relative z-10 -mx-6 mt-2 aspect-[4/3]" style={photoMask}><Image src={p.images[0]} alt={p.name} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.07]" /></div>
      <div className="relative z-10 mt-auto">
        <p className="text-[10px] font-bold uppercase tracking-[.26em] opacity-80">{p.name}</p>
        <h3 className="mb-1.5 mt-1.5 font-serif text-[clamp(34px,3.2vw,46px)] font-light italic leading-none">{p.short}</h3>
        <p className="font-display text-lg uppercase tracking-wide" style={{ color: p.accent }}>{p.tagline}</p>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed opacity-85">{p.desc}</p>
        <div className="mt-5 flex gap-3">
          <Link href={`/products/${p.slug}`} data-track={`Explore · ${p.name}`} className={`grid min-h-[48px] flex-1 place-items-center rounded-full text-[11px] font-bold uppercase tracking-[.16em] ring-1 transition ${dark ? "ring-black/40 hover:bg-black/10" : "ring-white/55 hover:bg-white/15"}`}>Explore this world</Link>
          <button data-track={`Add · ${p.name}`} data-fn="add" disabled={!(price > 0)} onClick={() => { addToCart(p.slug, 1); setAdded(true); clearTimeout(t.current); t.current = window.setTimeout(() => setAdded(false), 1500); }}
            className={`min-h-[48px] min-w-[96px] rounded-full px-5 text-[11px] font-bold uppercase tracking-[.16em] transition disabled:opacity-40 ${dark ? "bg-[#2a120a] text-[#fbefdc] hover:bg-black" : "bg-[#fbefdc] text-[#1b0d09] hover:bg-white"}`}>{added ? "Added ✓" : "Add +"}</button></div>
      </div></article></motion.li>);
}
/** The six flavors as colour-coded cards (home page and /collection). */
export default function MenuCards() {
  const pr = usePrices();
  return <ul data-zone="Menu cards" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{products.map((p, k) => <Card key={p.slug} p={p} k={k} price={pr?.prices[p.slug] ?? 0} loaded={!!pr} />)}</ul>;
}
