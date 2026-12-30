"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { products } from "@/data/products";
import { useIntroReady } from "@/lib/intro";
import { photoMask } from "@/lib/mask";
import { money, usePrices } from "@/lib/usePrices";
import BuildBox from "./BuildBox";
import { Floaters } from "./Art";

const E = [0.2, 0.7, 0.2, 1] as const;
const word = { in: (d: number) => ({ x: d * 180, opacity: 0 }), mid: { x: 0, opacity: 1, transition: { duration: 0.9, ease: E } }, out: (d: number) => ({ x: -d * 180, opacity: 0, transition: { duration: 0.5 } }) };
const pic = { in: (d: number) => ({ x: d * 160, opacity: 0, scale: 0.9, rotate: d * 2.5 }), mid: { x: 0, opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.9, ease: E } }, out: (d: number) => ({ x: -d * 160, opacity: 0, scale: 0.92, transition: { duration: 0.45 } }) };

/** The home screen: every flavor is its own "world". Swipe, drag, use the arrows or tap a thumbnail to travel between them. */
export default function Showcase() {
  const [i, setI] = useState(0), [dir, setDir] = useState(1), ready = useIntroReady(), ref = useRef<HTMLElement>(null), inView = useInView(ref, { margin: "-35% 0px -35% 0px" }), pr = usePrices();
  const p = products[i], dark = p.fg === "dark", fg = dark ? "#2a120a" : "#fbefdc", price = pr?.prices[p.slug] ?? 0, n = products.length;
  const go = useCallback((d: number) => { setDir(d); setI((v) => (v + d + n) % n); }, [n]);
  const pick = (k: number) => { if (k === i) return; setDir(k > i ? 1 : -1); setI(k); };
  useEffect(() => { if (!inView) return; const k = (e: KeyboardEvent) => { if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)) return; if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [inView, go]);
  const move = (e: React.PointerEvent) => { if (e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(); ref.current?.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * -26)); ref.current?.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * -18)); };
  const arrow = `grid h-9 w-9 flex-none place-items-center rounded-full ring-1 transition sm:h-11 sm:w-11 ${dark ? "ring-black/35 hover:bg-black/10" : "ring-white/45 hover:bg-white/15"}`;
  return (<section ref={ref} id="flavors" data-zone="Flavor showcase" aria-label="Flavors" onPointerMove={move} style={{ color: fg, transition: "color .6s" }} className="relative isolate overflow-hidden pb-10 lg:min-h-[max(100svh,790px)] lg:pb-0">
    <motion.div aria-hidden className="absolute inset-0 -z-20" initial={false} animate={{ backgroundColor: p.tone }} transition={{ duration: 0.9 }} />
    <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_52%,rgba(255,255,255,.16),transparent_70%),linear-gradient(to_bottom,rgba(0,0,0,.3),transparent_26%,transparent_64%,rgba(0,0,0,.4))]" />
    <h1 className="sr-only">Crust &amp; Core: crunchy outside, chaos inside. Six brownie flavors.</h1>
    <motion.div className="contents" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.8 }}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[70px] z-0 grid place-items-center lg:top-[13%]">
        <AnimatePresence mode="popLayout" custom={dir} initial={false}><motion.div key={p.slug} custom={dir} variants={word} initial="in" animate="mid" exit="out" className="whitespace-nowrap font-display uppercase leading-[.82] tracking-[.01em] text-[clamp(130px,31vw,540px)]" style={{ color: dark ? "rgba(90,36,16,.14)" : "rgba(0,0,0,.2)" }}>{p.word}</motion.div></AnimatePresence></div>
      <div aria-hidden className="absolute inset-x-0 top-0 z-10 h-[430px] lg:inset-0 lg:h-auto"><AnimatePresence initial={false}><motion.div key={p.slug} className="absolute inset-0" exit={{ opacity: 0 }}><Floaters kinds={p.floaters} layer="back" /></motion.div></AnimatePresence></div>
      <div aria-hidden className="absolute inset-x-0 top-0 z-[25] h-[430px] lg:inset-0 lg:h-auto"><AnimatePresence initial={false}><motion.div key={p.slug} className="absolute inset-0" exit={{ opacity: 0 }}><Floaters kinds={p.floaters} layer="front" /></motion.div></AnimatePresence></div>
      <motion.div className="absolute inset-0 z-[5] cursor-grab touch-pan-y active:cursor-grabbing" onPanEnd={(_, f) => { if (Math.abs(f.offset.x) > 70 && Math.abs(f.offset.x) > Math.abs(f.offset.y)) go(f.offset.x < 0 ? 1 : -1); }} />
      <div className="pointer-events-none relative z-20 -ml-[12.5%] mt-24 aspect-[3/2] w-[125%] lg:absolute lg:left-[55%] lg:top-[53%] lg:ml-0 lg:mt-0 lg:w-[min(60vw,980px)] lg:-translate-x-1/2 lg:-translate-y-1/2">
        <AnimatePresence mode="popLayout" custom={dir} initial={false}><motion.div key={p.slug} custom={dir} variants={pic} initial="in" animate="mid" exit="out" className="absolute inset-0" style={photoMask}>
          <Image src={p.images[0]} alt={`${p.name}: ${p.desc}`} fill priority={i === 0} sizes="(min-width:1024px) 62vw, 125vw" className="object-cover" /></motion.div></AnimatePresence></div>
      <div className="relative z-30 mt-2 px-6 lg:absolute lg:left-[4.5%] lg:top-[26%] lg:mt-0 lg:w-[min(31vw,440px)] lg:px-0">
        <AnimatePresence mode="wait" initial={false}><motion.div key={p.slug} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.12, ease: E } }} exit={{ opacity: 0, y: -14, transition: { duration: 0.25 } }} aria-live="polite">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.28em]"><span className="h-px w-10 bg-current opacity-60" />{p.name}</p>
          <h2 className="mb-2 mt-3 font-serif text-[clamp(46px,5.6vw,88px)] font-light italic leading-[.95]">{p.short}</h2>
          <p className="font-display text-[clamp(22px,2.5vw,36px)] uppercase leading-tight tracking-wide" style={{ color: p.accent }}>{p.tagline}</p>
          <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed opacity-90">{p.desc}</p>
          <ul className="mt-5 flex flex-wrap gap-2">{p.parts.slice(0, 3).map((x) => <li key={x} className={`rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] ring-1 backdrop-blur-sm ${dark ? "bg-white/45 ring-black/35" : "bg-black/20 ring-white/45"}`}>{x}</li>)}</ul>
          <div className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-2"><p className="flex items-baseline gap-3"><span className="text-[10px] font-bold uppercase tracking-[.26em] opacity-70">Per piece</span><span className="font-display text-4xl tracking-wide">{price > 0 ? money(price) : pr ? "Soon" : " "}</span></p>
            <Link href={`/products/${p.slug}`} data-track={`Explore · ${p.name}`} className="text-[11px] font-bold uppercase tracking-[.2em] underline underline-offset-[6px] opacity-90 hover:opacity-100">Explore this world →</Link></div>
        </motion.div></AnimatePresence></div>
      <div className="relative z-30 mx-5 mt-8 lg:absolute lg:right-[3.5%] lg:top-[19%] lg:mx-0 lg:mt-0 lg:w-[min(24vw,350px)]"><BuildBox p={p} dark={dark} /></div>
      <div className="relative z-30 mt-10 flex flex-col items-center gap-3 px-4 lg:absolute lg:inset-x-0 lg:bottom-6 lg:mt-0">
        <div className="flex items-center gap-1.5 sm:gap-3"><button aria-label="Previous flavor" data-track="Flavor · previous" className={arrow} onClick={() => go(-1)}><ArrowLeft size={18} /></button>
          <ul className="flex items-center gap-1.5 sm:gap-3">{products.map((q, k) => <li key={q.slug}><button aria-label={q.name} aria-current={k === i} data-track={`Flavor · ${q.short}`} onClick={() => pick(k)} className={`relative block h-10 w-10 overflow-hidden rounded-full transition duration-300 sm:h-14 sm:w-14 ${k === i ? "scale-110 ring-2 ring-offset-2" : "opacity-70 hover:opacity-100"}`} style={{ ["--tw-ring-color" as string]: fg, ["--tw-ring-offset-color" as string]: p.tone }}><Image src={q.images[0]} alt="" fill sizes="56px" className="object-cover" /></button></li>)}</ul>
          <button aria-label="Next flavor" data-track="Flavor · next" className={arrow} onClick={() => go(1)}><ArrowRight size={18} /></button></div>
        <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-[.22em]"><span className="tabular-nums">{String(i + 1).padStart(2, "0")} <span className="opacity-50">/ {String(n).padStart(2, "0")}</span></span><span className="h-px w-24 bg-current/30" style={{ background: "linear-gradient(to right, currentColor " + ((i + 1) / n) * 100 + "%, rgba(128,128,128,.4) 0)" }} /><span className="hidden opacity-70 sm:inline">← Drag to explore →</span></div></div>
    </motion.div></section>);
}
