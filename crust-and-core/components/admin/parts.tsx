"use client";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { products } from "@/data/products";
import { weekdayOf } from "@/lib/analytics/time";
import type { Row } from "@/lib/analytics/types";
import { HELP } from "./help";
import type { Lang, makeT } from "./i18n";

type T = ReturnType<typeof makeT>;
export const cls = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");
export const Ui = createContext<{ t: T; lang: Lang; loc: string; N: (n: number) => string; help: (id: string, title: string) => void }>(null as never);
export const useUi = () => useContext(Ui);
export function usePageName() {
  const { t } = useUi();
  return (p: string) => p === "/" ? t("p_home") : p === "/collection" ? t("p_collection") : p === "/story" ? t("p_story") : p === "/order" ? t("p_order") : p.startsWith("/products/") ? products.find((x) => p.endsWith(x.slug))?.name ?? p : t("p_other");
}

/* ---------- layout primitives ---------- */
/** Every section is a Card. The "?" button opens a plain-language explanation (how it works + what it is for). */
export function Card({ id, title, aside, className, children }: { id: string; title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  const { t, help } = useUi();
  return (<section className={cls("flex min-w-0 flex-col rounded-[28px] bg-[#1a0f0c] bg-gradient-to-b from-white/[.045] to-transparent p-5 ring-1 ring-white/[.07] md:p-6", className)}>
    <header className="mb-5 flex min-h-[36px] flex-wrap items-center justify-between gap-x-3 gap-y-2"><h2 className="!font-sans !text-[17px] !font-medium !leading-tight !tracking-normal">{title}</h2>
      <div className="flex items-center gap-2">{aside}<button onClick={() => help(id, title)} aria-label={`${t("helpAbout")}: ${title}`} title={t("helpAbout")} className="flex h-8 flex-none items-center gap-1.5 rounded-full bg-acc/15 py-0 pe-3 ps-1 text-xs font-medium text-acc transition hover:bg-acc hover:text-[#1b0d09]"><span className="grid h-6 w-6 place-items-center rounded-full bg-acc text-[13px] font-semibold text-[#1b0d09]">?</span>{t("helpShort")}</button></div></header>
    {children}</section>);
}
export const Tile = ({ className, children }: { className?: string; children: React.ReactNode }) => <div className={cls("rounded-2xl bg-white/[.045] p-4", className)}>{children}</div>;
export function Seg<V extends string>({ value, options, onChange, label }: { value: V; options: [V, string][]; onChange: (v: V) => void; label?: string }) {
  return (<div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-full bg-white/[.06] p-1">{options.map(([v, l]) => <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}
    className={cls("min-h-[34px] flex-none whitespace-nowrap rounded-full px-4 text-sm transition", value === v ? "bg-ink font-medium text-[#1b0d09]" : "text-mute hover:text-ink")}>{l}</button>)}</div>);
}
export const Chip = ({ on, children, ...p }: { on?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} aria-pressed={on} className={cls("min-h-[36px] rounded-full px-4 text-sm transition", on ? "bg-ink font-medium text-[#1b0d09]" : "bg-white/[.07] text-mute hover:text-ink")}>{children}</button>);

/** Green / red change tag, like "↗ 2.4%". */
export function Pill({ cur, prev }: { cur: number; prev: number }) {
  const { t } = useUi(); if (!prev && !cur) return null;
  if (!prev) return <span className="rounded-full bg-acc/20 px-2.5 py-0.5 text-xs font-medium text-acc">{t("newLbl")}</span>;
  const p = Math.round(((cur - prev) / prev) * 1000) / 10; if (p === 0) return <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-mute">0%</span>;
  return <span dir="ltr" className={cls("whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums", p > 0 ? "bg-[#9be7b0] text-[#10260f]" : "bg-[#f4a3a3] text-[#3a0f0f]")}>{p > 0 ? "↗" : "↘"} {Math.abs(p)}%</span>;
}
export function Stat({ label, value, pill, big }: { label: string; value: string; pill?: React.ReactNode; big?: boolean }) {
  return <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={cls("font-serif font-light leading-none tabular-nums", big ? "text-[clamp(40px,5vw,58px)]" : "text-4xl")}>{value}</span>{pill}</div><p className="mt-2 text-sm text-mute">{label}</p></div>;
}

/* ---------- help dialog ---------- */
export function HelpDialog({ id, title, onClose }: { id: string; title: string; onClose: () => void }) {
  const { t, lang } = useUi(); const [how, why] = HELP[lang][id] ?? ["", ""]; const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus(); const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "Tab") { e.preventDefault(); btn.current?.focus(); } };
    addEventListener("keydown", k); return () => { removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (<div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="max-h-[90svh] w-full max-w-lg overflow-auto rounded-[28px] bg-[#1f120e] p-7 ring-1 ring-white/10 md:p-9">
      <h3 className="text-[28px]">{title}</h3>
      <p className="mt-6 text-sm text-acc">{t("helpHow")}</p><p className="mt-1.5 text-[15px] leading-[1.75] text-ink/85">{how}</p>
      <p className="mt-6 text-sm text-acc">{t("helpWhy")}</p><p className="mt-1.5 text-[15px] leading-[1.75] text-ink/85">{why}</p>
      <button ref={btn} onClick={onClose} className="btn mt-8">{t("helpClose")}</button></div></div>);
}

/* ---------- charts ---------- */
function smooth(p: [number, number][], lo: number, hi: number) {
  if (!p.length) return ""; let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`; const k = 0.16;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2, cl = (y: number) => Math.min(hi, Math.max(lo, y));
    d += ` C${(p1[0] + (p2[0] - p0[0]) * k).toFixed(1)},${cl(p1[1] + (p2[1] - p0[1]) * k).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) * k).toFixed(1)},${cl(p2[1] - (p3[1] - p1[1]) * k).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
/** Smooth glowing area (amber, hatched) plus an optional cream line on its own scale. Hover for a dashed cursor and value chips. */
export function AreaChart({ a, b, labels, aName, bName, fmt, h = 250 }: { a: number[]; b?: number[]; labels: string[]; aName: string; bName?: string; fmt: (n: number) => string; h?: number }) {
  const uid = useId().replace(/:/g, ""); const box = useRef<HTMLDivElement>(null); const [w, setW] = useState(640); const [hov, setHov] = useState<number | null>(null);
  useEffect(() => { const el = box.current; if (!el) return; setW(Math.max(240, el.clientWidth)); const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width)))); ro.observe(el); return () => ro.disconnect(); }, []);
  const n = a.length, top = 38, bot = 8, X = (i: number) => (n <= 1 ? w / 2 : (i / (n - 1)) * w), Y = (v: number, m: number) => top + (1 - v / m) * (h - top - bot);
  const ma = Math.max(1, ...a), mb = Math.max(1, ...(b ?? [])); const pa = a.map((v, i) => [X(i), Y(v, ma)] as [number, number]), pb = (b ?? []).map((v, i) => [X(i), Y(v, mb)] as [number, number]);
  const line = smooth(pa, top, h - bot), area = n > 1 ? `${line} L${w},${h} L0,${h} Z` : "";
  const at = (cx: number) => { const r = box.current?.getBoundingClientRect(); if (!r || n < 1) return; setHov(n <= 1 ? 0 : Math.min(n - 1, Math.max(0, Math.round(((cx - r.left) / r.width) * (n - 1))))); };
  const ticks = Array.from(new Set(Array.from({ length: Math.min(n, w < 520 ? 4 : 7) }, (_, k) => (n <= 1 ? 0 : Math.round((k / (Math.min(n, w < 520 ? 4 : 7) - 1 || 1)) * (n - 1))))));
  const chip = (c: string, v: string, nm: string) => <span className="flex items-center gap-1.5 rounded-full bg-[#2b1b15] px-3 py-1 text-xs tabular-nums ring-1 ring-white/10" title={nm}><i className={cls("h-2 w-2 rounded-full", c)} />{v}</span>;
  return (<div dir="ltr"><div ref={box} className="relative touch-pan-y select-none" style={{ height: h }} onMouseMove={(e) => at(e.clientX)} onMouseLeave={() => setHov(null)} onTouchMove={(e) => at(e.touches[0].clientX)} onTouchEnd={() => setHov(null)}>
    <svg width={w} height={h} className="absolute inset-0 overflow-visible" aria-hidden>
      <defs><linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8a45a" stopOpacity=".38" /><stop offset="1" stopColor="#e8a45a" stopOpacity="0" /></linearGradient>
        <pattern id={`p${uid}`} width="5" height="5" patternUnits="userSpaceOnUse"><line x1="1.5" y1="0" x2="1.5" y2="5" stroke="#e8a45a" strokeOpacity=".55" strokeWidth="1" /></pattern>
        <linearGradient id={`f${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".85" stopColor="#fff" stopOpacity="0" /></linearGradient><mask id={`m${uid}`}><rect width={w} height={h} fill={`url(#f${uid})`} /></mask></defs>
      {[0, 1, 2, 3].map((k) => <line key={k} x1="0" x2={w} y1={top + (k / 3) * (h - top - bot)} y2={top + (k / 3) * (h - top - bot)} stroke="#f6ead9" strokeOpacity=".07" strokeDasharray="2 6" />)}
      {area && <><path d={area} fill={`url(#g${uid})`} /><path d={area} fill={`url(#p${uid})`} mask={`url(#m${uid})`} /></>}
      {n > 1 && pb.length > 1 && <path d={smooth(pb, top, h - bot)} fill="none" stroke="#f6ead9" strokeWidth="2" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 5px rgba(246,234,217,.35))" }} />}
      {n > 1 ? <path d={line} fill="none" stroke="#e8a45a" strokeWidth="2.5" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px rgba(232,164,90,.65))" }} /> : n === 1 && <circle cx={pa[0][0]} cy={pa[0][1]} r="5" fill="#e8a45a" />}
    </svg>
    {hov !== null && pa[hov] && <>
      <div className="pointer-events-none absolute bottom-0 top-8 border-s border-dashed border-ink/40" style={{ left: X(hov) }} />
      <span className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-4 ring-acc/40" style={{ left: pa[hov][0], top: pa[hov][1] }} />
      {pb[hov] && <span className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/80 ring-2 ring-black/30" style={{ left: pb[hov][0], top: pb[hov][1] }} />}
      <div className="pointer-events-none absolute top-0 flex -translate-x-1/2 gap-1.5 whitespace-nowrap" style={{ left: Math.min(w - 80, Math.max(80, X(hov))) }}>{chip("bg-acc", fmt(a[hov]), aName)}{b && chip("bg-ink", fmt(b[hov]), bName ?? "")}</div></>}
  </div>
  <div className="relative mt-3 h-6 text-[11px] text-ink/50">{ticks.filter((i) => hov === null || Math.abs(X(i) - X(hov)) > 72).map((i) => <span key={i} className="absolute top-0 whitespace-nowrap" style={{ left: X(i), transform: `translateX(${i === 0 && n > 1 ? "0" : i === n - 1 && n > 1 ? "-100%" : "-50%"})` }}>{labels[i]}</span>)}
    {hov !== null && <span className="absolute -top-0.5 whitespace-nowrap rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-medium text-[#1b0d09]" style={{ left: Math.min(w - 60, Math.max(60, X(hov))), transform: "translateX(-50%)" }}>{labels[hov]}</span>}</div></div>);
}

/** Tall rounded tracks with a hatched fill; the biggest one is solid amber with a value chip. */
export function PillBars({ data, h = 200 }: { data: { label: string; value: number }[]; h?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value)), top = max > 0 ? data.findIndex((d) => d.value === max) : -1;
  return (<div dir="ltr" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>{data.map((d, i) => { const ht = d.value ? Math.max(12, (d.value / max) * (h - 30)) : 0; return (
    <div key={d.label} className="text-center"><div className="relative rounded-2xl bg-white/[.045]" style={{ height: h }} title={`${d.label}: ${d.value}`}>
      <div className={cls("absolute inset-x-0 bottom-0 rounded-2xl", i === top ? "bg-acc" : "")} style={{ height: ht, ...(i === top ? {} : { backgroundImage: "repeating-linear-gradient(135deg, rgba(246,234,217,.2) 0 2px, transparent 2px 7px)", backgroundColor: "rgba(246,234,217,.05)" }) }}>
        {d.value > 0 && <span className={cls("absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs tabular-nums", i === top ? "top-2 rounded-full bg-ink px-2 py-0.5 font-medium text-[#1b0d09]" : "-top-5 text-mute")}>{d.value}</span>}</div></div>
      <p className="mt-2 text-xs text-mute">{d.label}</p></div>); })}</div>);
}

/** Thin rounded bars (24 hours). */
export function BarChart({ data, fmt, h = 200, every }: { data: { label: string; value: number; sub?: string }[]; fmt: (n: number) => string; h?: number; every?: number }) {
  const [hov, setHov] = useState<number | null>(null); const max = Math.max(1, ...data.map((d) => d.value)); const step = every ?? Math.max(1, Math.ceil(data.length / 8)); const sel = hov !== null ? data[hov] : null;
  return (<div dir="ltr"><div className="mb-2 flex min-h-[26px] items-baseline justify-between text-sm"><span className="text-mute">{sel?.label ?? ""}</span><span className="font-serif text-xl tabular-nums">{sel ? fmt(sel.value) : ""}</span></div>
    <div className="flex items-end gap-[3px]" style={{ height: h }} onMouseLeave={() => setHov(null)}>{data.map((d, i) => <button key={i} aria-label={`${d.label}: ${fmt(d.value)}`} onMouseEnter={() => setHov(i)} onFocus={() => setHov(i)} onBlur={() => setHov(null)} className="relative h-full min-w-[3px] flex-1 rounded-full bg-white/[.045] outline-offset-2">
      <span className={cls("absolute inset-x-0 bottom-0 rounded-full transition-colors", hov === i ? "bg-ink" : "bg-acc")} style={{ height: `${d.value ? Math.max(4, (d.value / max) * 100) : 0}%` }} /></button>)}</div>
    <div className="mt-2 flex gap-[3px] text-[10px] text-ink/50">{data.map((d, i) => <span key={i} className="flex min-w-[3px] flex-1 justify-center whitespace-nowrap">{i % step === 0 ? d.sub ?? d.label : ""}</span>)}</div></div>);
}

const BUB = ["#e8a45a", "#f6ead9", "#b8763b", "#9bc38b"], BUBTXT = ["#1b0d09", "#1b0d09", "#fff4e6", "#10210f"];
const SPOT = [{ x: 0, y: 62 }, { x: 36, y: 0 }, { x: 52, y: 100 }, { x: 80, y: 38 }];
/** Overlapping circles sized by share (top 4). */
export function Bubbles({ rows, name }: { rows: Row[]; name: (n: string) => string }) {
  const top = rows.slice(0, 4), sum = rows.reduce((a, r) => a + r.count, 0) || 1, max = top[0]?.count || 1; if (!top.length) return null;
  return (<div dir="ltr" className="relative mx-auto h-[250px] w-full max-w-[380px]">{top.map((r, i) => { const d = Math.round(Math.max(58, 176 * Math.sqrt(r.count / max))); const pc = Math.round((r.count / sum) * 100);
    return <div key={r.name} className="absolute grid place-items-center rounded-full text-center" title={`${name(r.name)} · ${r.count}`} style={{ width: d, height: d, left: `${SPOT[i].x}%`, top: SPOT[i].y, background: BUB[i], color: BUBTXT[i], opacity: i === 0 ? 0.92 : 0.96, zIndex: 4 - i }}>
      <div className="px-1 leading-tight"><p className={cls("font-serif font-light", d > 120 ? "text-4xl" : d > 80 ? "text-2xl" : "text-lg")}>{pc}%</p>{d > 78 && <p className="truncate text-[11px] opacity-80" style={{ maxWidth: d - 16 }}>{name(r.name)}</p>}</div></div>; })}</div>);
}

export function RankList({ rows, empty, total }: { rows: Row[]; empty: string; total?: number }) {
  if (!rows.length) return <p className="py-2 text-sm text-mute">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.count)) || 1, sum = (total ?? rows.reduce((s, r) => s + r.count, 0)) || 1;
  return <ul className="space-y-3">{rows.map((r) => <li key={r.name}><div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate">{r.name}</span><span className="flex-none tabular-nums text-mute">{r.count} <span className="text-ink/40">· {Math.round((r.count / sum) * 100)}%</span></span></div>
    <div className="mt-1.5 h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-acc" style={{ width: `${Math.max(3, (r.count / max) * 100)}%` }} /></div></li>)}</ul>;
}

/** Weekday x hour grid, darker = busier. */
export function Heat({ grid, rows, hourLabel }: { grid: number[][]; rows: { idx: number; name: string }[]; hourLabel: (h: number) => string }) {
  const max = Math.max(1, ...grid.flat());
  return (<div dir="ltr" className="overflow-x-auto"><div className="grid min-w-[560px] gap-[3px] pe-6" style={{ gridTemplateColumns: "44px repeat(24, minmax(0, 1fr))" }}>
    {rows.map((r) => <div key={r.idx} className="contents"><span className="pe-2 text-end text-[11px] leading-6 text-mute">{r.name}</span>
      {grid[r.idx].map((v, h) => <span key={h} title={`${r.name} ${hourLabel(h)} · ${v}`} className="h-6 rounded-md bg-acc" style={{ opacity: v ? 0.14 + (v / max) * 0.86 : 0.06 }} />)}</div>)}
    <span />{Array.from({ length: 24 }, (_, h) => <span key={h} className="flex justify-center whitespace-nowrap text-[10px] text-ink/50">{h % 3 === 0 ? hourLabel(h) : ""}</span>)}</div></div>);
}

/** Month grid for picking a day or a range (click a day, then click a second day). Weeks start on Saturday. */
export function Calendar({ min, max, from, to, onPick, marks }: { min: string; max: string; from: string; to: string; onPick: (a: string, b: string) => void; marks: Set<string> }) {
  const { loc } = useUi(); const [month, setMonth] = useState(to.slice(0, 7)); const [anchor, setAnchor] = useState<string | null>(null);
  useEffect(() => setMonth(to.slice(0, 7)), [to]);
  const [y, m] = month.split("-").map(Number), dim = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = (weekdayOf(`${month}-01`) + 1) % 7;
  const shift = (d: number) => { const dt = new Date(Date.UTC(y, m - 1 + d, 1)); setMonth(dt.toISOString().slice(0, 7)); };
  const title = new Date(`${month}-01T12:00:00Z`).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
  const wd = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 6 + i)).toLocaleDateString(loc, { weekday: "narrow", timeZone: "UTC" }));
  const click = (k: string) => { if (!anchor) { setAnchor(k); onPick(k, k); } else { onPick(k < anchor ? k : anchor, k < anchor ? anchor : k); setAnchor(null); } };
  const arrow = "grid h-8 w-8 place-items-center rounded-full bg-white/[.06] text-mute transition hover:text-ink disabled:opacity-25";
  return (<div dir="ltr"><div className="mb-4 flex items-center justify-between"><button className={arrow} disabled={`${month}-01` <= min.slice(0, 7) + "-01"} onClick={() => shift(-1)} aria-label="Previous month">‹</button>
    <span className="text-sm font-medium">{title}</span><button className={arrow} disabled={month >= max.slice(0, 7)} onClick={() => shift(1)} aria-label="Next month">›</button></div>
    <div className="grid grid-cols-7 gap-1.5">{wd.map((d, i) => <span key={i} className="pb-1 text-center text-[11px] text-ink/45">{d}</span>)}
      {Array.from({ length: lead }, (_, i) => <span key={"b" + i} />)}
      {Array.from({ length: dim }, (_, i) => { const k = `${month}-${String(i + 1).padStart(2, "0")}`, off = k < min || k > max, on = k >= from && k <= to;
        return <button key={k} disabled={off} onClick={() => click(k)} aria-pressed={on} className={cls("relative grid aspect-square place-items-center rounded-xl text-sm tabular-nums transition", off ? "opacity-25" : on ? "bg-acc font-medium text-[#1b0d09]" : "bg-white/[.045] text-ink/85 hover:bg-white/[.12]")}>{i + 1}{marks.has(k) && !off && <i className={cls("absolute bottom-1 h-1 w-1 rounded-full", on ? "bg-[#1b0d09]" : "bg-acc")} />}</button>; })}</div></div>);
}
