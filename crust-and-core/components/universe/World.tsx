"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/types";
import { money, usePrices } from "@/lib/usePrices";
import { photoMask } from "@/lib/mask";
import BuildBox from "./BuildBox";
import { Floaters } from "./Art";

/** A single flavor's world (product page): the same look as the home showcase, for one flavor. */
export default function World({ p }: { p: Product }) {
  const ref = useRef<HTMLElement>(null), pr = usePrices(), dark = p.fg === "dark", price = pr?.prices[p.slug] ?? 0;
  const move = (e: React.PointerEvent) => { if (e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(); ref.current?.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * -26)); ref.current?.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * -18)); };
  return (<section ref={ref} onPointerMove={move} data-zone="Product world" style={{ background: p.tone, color: dark ? "#2a120a" : "#fbefdc" }} className="relative isolate overflow-hidden pb-12 lg:min-h-[max(100svh,760px)] lg:pb-0">
    <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_52%,rgba(255,255,255,.16),transparent_70%),linear-gradient(to_bottom,rgba(0,0,0,.3),transparent_26%,transparent_64%,rgba(0,0,0,.4))]" />
    <p aria-hidden className="pointer-events-none absolute inset-x-0 top-[70px] z-0 whitespace-nowrap text-center lg:top-[13%] font-display text-[clamp(130px,31vw,540px)] uppercase leading-[.82]" style={{ color: dark ? "rgba(90,36,16,.14)" : "rgba(0,0,0,.2)" }}>{p.word}</p>
    <div aria-hidden className="absolute inset-x-0 top-0 z-10 h-[430px] lg:inset-0 lg:h-auto"><Floaters kinds={p.floaters} layer="back" /></div>
    <div aria-hidden className="absolute inset-x-0 top-0 z-[25] h-[430px] lg:inset-0 lg:h-auto"><Floaters kinds={p.floaters} layer="front" /></div>
    <div className="pointer-events-none relative z-20 -ml-[12.5%] mt-24 aspect-[3/2] w-[125%] lg:absolute lg:left-[55%] lg:top-[54%] lg:ml-0 lg:mt-0 lg:w-[min(60vw,980px)] lg:-translate-x-1/2 lg:-translate-y-1/2">
      <motion.div initial={{ opacity: 0, scale: 0.92, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} className="absolute inset-0" style={photoMask}>
        <Image src={p.images[0]} alt={`${p.name}: ${p.desc}`} fill priority sizes="(min-width:1024px) 60vw, 125vw" className="object-cover" /></motion.div></div>
    <div className="relative z-30 mt-2 px-6 lg:absolute lg:left-[4.5%] lg:top-[24%] lg:mt-0 lg:w-[min(31vw,440px)] lg:px-0">
      <Link href="/collection" data-track="Back to collection" className="text-[11px] font-bold uppercase tracking-[.26em] opacity-80 hover:opacity-100">← The collection</Link>
      <p className="mt-6 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.28em]"><span className="h-px w-10 bg-current opacity-60" />{p.name}</p>
      <h1 className="mb-2 mt-3 font-serif text-[clamp(46px,5.6vw,88px)] font-light italic leading-[.95]">{p.short}</h1>
      <p className="font-display text-[clamp(22px,2.5vw,36px)] uppercase leading-tight tracking-wide" style={{ color: p.accent }}>{p.tagline}</p>
      <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed opacity-90">{p.desc}</p>
      <ul className="mt-5 flex flex-wrap gap-2">{p.parts.map((x) => <li key={x} className={`rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] ring-1 backdrop-blur-sm ${dark ? "bg-white/45 ring-black/35" : "bg-black/20 ring-white/45"}`}>{x}</li>)}</ul>
      <p className="mt-6 flex items-baseline gap-3"><span className="text-[10px] font-bold uppercase tracking-[.26em] opacity-70">Per piece</span><span className="font-display text-4xl tracking-wide">{price > 0 ? money(price) : pr ? "Soon" : " "}</span></p></div>
    <div className="relative z-30 mx-5 mt-8 lg:absolute lg:right-[3.5%] lg:top-[19%] lg:mx-0 lg:mt-0 lg:w-[min(24vw,350px)]"><BuildBox p={p} dark={dark} /></div>
  </section>);
}
