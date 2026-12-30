"use client";
import { useEffect, useState } from "react";
import { markReady } from "@/lib/intro";
import { Ingredient, type Ing } from "@/components/universe/Art";
/** Intro splash: the brand name large, the tagline, and ingredients drifting by, until the page has really loaded (+900ms), then it fades away
 *  while the showcase appears. Overlay is in the server HTML (no flash), never blocks input once done, hard cap 3.5s. */
const DRIFT: { k: Ing; l: string; t: string; w: number; d: number; x: number; r: number }[] = [
  { k: "chocolate", l: "9%", t: "20%", w: 130, d: 5, x: 18, r: 18 }, { k: "pistachio", l: "82%", t: "16%", w: 108, d: 6.5, x: -14, r: -22 }, { k: "cookie", l: "86%", t: "66%", w: 150, d: 7, x: -20, r: 26 },
  { k: "toffee", l: "12%", t: "70%", w: 116, d: 5.5, x: 16, r: -16 }, { k: "bean", l: "46%", t: "10%", w: 80, d: 6, x: 10, r: 30 }, { k: "biscuit", l: "58%", t: "82%", w: 126, d: 8, x: -12, r: 12 }];
export default function Preloader() {
  const [done, setDone] = useState(false), [gone, setGone] = useState(false);
  useEffect(() => {
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches; let t = 0;
    const finish = () => { setDone(true); markReady(); };
    const onLoad = () => { t = window.setTimeout(finish, rm ? 0 : 900); };
    document.readyState === "complete" ? onLoad() : addEventListener("load", onLoad, { once: true });
    const cap = window.setTimeout(finish, 3500);
    return () => { clearTimeout(t); clearTimeout(cap); removeEventListener("load", onLoad); };
  }, []);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setGone(true), 1500); return () => clearTimeout(t); }, [done]);
  if (gone) return null;
  return (<div className={`intro${done ? " done" : ""}`} aria-hidden="true">
    {DRIFT.map((d, i) => <div key={i} className="f" style={{ left: d.l, top: d.t, width: d.w, ["--d" as string]: `${d.d}s`, ["--x" as string]: `${d.x}px`, ["--r2" as string]: `${d.r}deg`, animationDelay: `${-i}s` }}><Ingredient kind={d.k} className="h-full w-full drop-shadow-[0_12px_14px_rgba(0,0,0,.4)]" /></div>)}
    <div className="relative"><div className="t">Crust <i>&amp;</i><br />Core</div><span className="s">Crunchy outside · Chaos inside</span></div></div>);
}
