import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { Reveal, ImageReveal } from "@/components/animations/Reveal";
import { CHAPTERS, type Chapter, type Para } from "@/data/story";

export const metadata: Metadata = { title: "Our Story", description: "A jar of jam, a quiet craft and a family table: how Crust & Core, our family’s brownie in six flavours, began." };

const EXT = ["jpg", "jpeg", "png", "webp", "avif"], DEV = process.env.NODE_ENV !== "production";
/** public/images/story/<chapter>-<a|b>.<ext>  ->  url, or null while the photo hasn't been added yet. */
function photo(n: number, slot: "a" | "b") {
  for (const e of EXT) { const f = `${n}-${slot}.${e}`; if (fs.existsSync(path.join(process.cwd(), "public", "images", "story", f))) return `/images/story/${f}`; }
  return null;
}

function Text({ p }: { p: Para }) {
  if (p.kind === "quote") return <blockquote className="mt-6 border-s-2 border-acc ps-5 font-serif text-[clamp(28px,3.4vw,46px)] font-light italic leading-[1.15] text-acc">{p.text}</blockquote>;
  if (p.kind === "accent") return <p className="mt-7 font-serif text-[clamp(24px,2.6vw,36px)] font-light italic leading-snug text-acc">{p.text}</p>;
  if (p.kind === "lead") return <p className="mt-6 font-serif text-[clamp(26px,3vw,40px)] font-light leading-tight">{p.text}</p>;
  return <p className="mt-6 max-w-[34em] text-[17px] leading-[1.85] text-ink/85">{p.text}</p>;
}

function Slot({ src, alt, hint, file, ratio }: { src: string | null; alt: string; hint: string; file: string; ratio: string }) {
  if (src) return <ImageReveal className="rounded-3xl"><div className={`relative ${ratio}`}><Image src={src} alt={alt} fill sizes="(max-width:768px) 55vw, 30vw" className="object-cover" /></div></ImageReveal>;
  if (!DEV) return null; // nothing half-finished is ever shown to customers
  return <div className={`grid ${ratio} place-items-center rounded-3xl border border-dashed border-acc/60 bg-ink/[.04] p-4 text-center`}><div><p className="text-xs font-bold uppercase tracking-[.2em] text-acc">Photo to add</p><p dir="rtl" lang="ar" className="mt-2 text-sm text-ink/80">{hint}</p><p className="mt-3 text-xs text-mute">public/images/story/{file}</p></div></div>;
}

function Photos({ c, flip }: { c: Chapter; flip: boolean }) {
  const a = photo(c.n, "a"), b = photo(c.n, "b"), fa = `${c.n}-a.jpg`, fb = `${c.n}-b.jpg`;
  if (!a && !b && !DEV) return null;
  const both = (a && b) || DEV;
  if (!both) return <Slot src={a ?? b} alt={c.photos[a ? 0 : 1].alt} hint="" file="" ratio="aspect-[4/3]" />;
  return (<div className="grid grid-cols-12 items-start gap-3 md:gap-5">
    <div className={`col-span-7 ${flip ? "order-2" : ""}`}><Slot src={a} alt={c.photos[0].alt} hint={c.photos[0].hint} file={fa} ratio="aspect-[4/5]" /></div>
    <div className={`col-span-5 mt-12 md:mt-24 ${flip ? "order-1" : ""}`}><Slot src={b} alt={c.photos[1].alt} hint={c.photos[1].hint} file={fb} ratio="aspect-[3/4]" /></div></div>);
}

export default function Story() {
  const missing = DEV ? CHAPTERS.flatMap((c) => (["a", "b"] as const).filter((s) => !photo(c.n, s)).map((s) => `${c.n}-${s}`)) : [];
  const last = CHAPTERS[CHAPTERS.length - 1], closing = last.paras.find((p) => p.kind === "closing");
  return (<div className="pb-28 pt-36">
    <section className="wrap"><Reveal><p className="eyebrow">Our Story</p><h1 className="mt-4 text-[clamp(44px,8vw,120px)]">Crust.<br /><i>And</i> core.</h1></Reveal>
      <Reveal delay={0.1}><nav aria-label="Chapters" className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm">{CHAPTERS.map((c) => <a key={c.n} href={`#chapter-${c.n}`} className="text-mute transition hover:text-acc"><span className="me-2 text-acc">0{c.n}</span>{c.title}</a>)}</nav></Reveal>
      {DEV && missing.length > 0 && <p role="status" className="mt-8 max-w-2xl rounded-2xl border border-dashed border-acc/60 p-4 text-sm text-mute">Developer note (customers never see this): {missing.length} story photos are still missing. Add them to <b className="text-ink">public/images/story/</b> as <b className="text-ink">{missing.join(", ")}</b> (.jpg / .png / .webp).</p>}
    </section>
    {CHAPTERS.map((c, i) => { const flip = i % 2 === 1, isLast = c.n === last.n, paras = c.paras.filter((p) => p.kind !== "closing"), shows = DEV || !!photo(c.n, "a") || !!photo(c.n, "b");
      return (<section key={c.n} id={`chapter-${c.n}`} className="wrap scroll-mt-28 py-20 md:py-28"><div className="grid items-center gap-12 md:grid-cols-12 md:gap-8">
        <Reveal className={shows ? `md:col-span-5 ${flip ? "md:order-2 md:ps-6" : "md:pe-6"}` : "md:col-span-8 md:col-start-3"}>
          <p aria-hidden className="font-serif text-[clamp(72px,10vw,150px)] font-light leading-[.8] text-acc/25">0{c.n}</p>
          <p className="eyebrow mt-5">Chapter {c.n}</p><h2 className="mt-3 text-[clamp(34px,4.6vw,66px)]">{c.title}</h2>
          {paras.map((p, k) => <Text key={k} p={p} />)}</Reveal>
        {shows && <div className={`md:col-span-7 ${flip ? "md:order-1" : ""}`}><Photos c={c} flip={flip} /></div>}</div>
        {isLast && closing && <Reveal className="mt-24 text-center"><p className="font-serif text-[clamp(40px,7vw,104px)] font-light leading-[1.05]">Crunch outside.<br /><i className="text-acc">Chaos inside.</i></p>
          <div className="mt-10 flex flex-wrap justify-center gap-4"><Link href="/collection" className="btn" data-track="Story · Explore the collection">Explore the collection →</Link><Link href="/order" className="btn btn-ghost" data-track="Story · Order">Order</Link></div></Reveal>}
      </section>); })}
  </div>);
}
