"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Live } from "@/lib/analytics/types";
import { Card, Tile, cls, usePageName, useUi } from "./parts";

export function beep() { try { const A = new (window.AudioContext || (window as any).webkitAudioContext)(); const o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); o.frequency.value = 880; g.gain.setValueAtTime(0.15, A.currentTime); g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + 0.5); o.start(); o.stop(A.currentTime + 0.5); } catch {} }

const LiveCtx = createContext<{ l: Live | null; off: number }>({ l: null, off: 0 });
/** Polls every 5 s while the tab is visible and shares the result with the Live and Activity cards. Beeps when an order starts (if alerts are on). */
export function LiveProvider({ alerts, children }: { alerts: boolean; children: React.ReactNode }) {
  const { t } = useUi(); const [l, setL] = useState<Live | null>(null); const [off, setOff] = useState(0); const seen = useRef<number | null>(null);
  useEffect(() => {
    let alive = true; const go = async () => { if (document.visibilityState !== "visible") return; try { const r = await fetch("/api/admin/live", { cache: "no-store" }); if (r.ok && alive) { const j: Live = await r.json(); setOff(Date.now() - j.now); setL(j); } } catch {} };
    go(); const a = setInterval(go, 5000); return () => { alive = false; clearInterval(a); };
  }, []);
  useEffect(() => {
    if (!l) return; const newest = Math.max(0, ...l.feed.filter((f) => f.k === "order").map((f) => f.t));
    if (seen.current !== null && newest > seen.current && alerts) { beep(); try { if (Notification.permission === "granted") new Notification(t("alertTitle"), { body: t("oFeed", { a: l.feed.find((f) => f.t === newest)?.a ?? "" }) }); } catch {} }
    seen.current = Math.max(seen.current ?? 0, newest);
  }, [l, alerts, t]);
  const v = useMemo(() => ({ l, off }), [l, off]);
  return <LiveCtx.Provider value={v}>{children}</LiveCtx.Provider>;
}

function useLive() {
  const { t, lang } = useUi(); const { l, off } = useContext(LiveCtx); const [, tick] = useState(0); const region = useMemo(() => { try { return new Intl.DisplayNames([lang], { type: "region" }); } catch { return null; } }, [lang]);
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  const since = (ts: number) => { const s = Math.max(0, Math.round((Date.now() - off - ts) / 1000)); return s < 5 ? t("justNow") : s < 60 ? t("ago", { a: `${s}${t("sec")}` }) : t("ago", { a: `${Math.floor(s / 60)}${t("min")}` }); };
  const place = (c: string) => (!c ? t("unknownPlace") : c.length === 2 ? region?.of(c) ?? c : c);
  return { l, since, place, t };
}

export function LiveCard({ className }: { className?: string }) {
  const { N } = useUi(); const { l, since, place, t } = useLive(); const pageName = usePageName();
  const tiles: [string, number | undefined][] = [[t("visitors"), l?.today.visitors], [t("pageviews"), l?.today.pageviews], [t("clicks"), l?.today.clicks], [t("orders"), l?.today.orders]];
  return (<Card id="live" title={t("cLive")} className={className} aside={<span className="flex items-center gap-1.5 text-xs text-mute"><i className={cls("h-2 w-2 rounded-full", l ? "bg-[#9be7b0]" : "bg-white/20")} />{t("autoOn")}</span>}>
    <div className="flex items-center gap-4"><span className="relative flex h-4 w-4 flex-none"><span className={cls("absolute inline-flex h-full w-full rounded-full bg-acc", l?.count ? "animate-ping opacity-60" : "opacity-20")} /><span className="relative inline-flex h-4 w-4 rounded-full bg-acc" /></span>
      <div><p className="font-serif text-[88px] font-light leading-[.85] tabular-nums">{l ? N(l.count) : "–"}</p></div></div>
    <p className="mb-5 mt-3 text-sm text-mute">{t("live")}</p>
    <div className="grid grid-cols-2 gap-2.5">{tiles.map(([k, v]) => <Tile key={k} className="!p-3"><p className="text-xs text-mute">{k}</p><p className="mt-0.5 font-serif text-2xl tabular-nums">{v === undefined ? "–" : N(v)}</p></Tile>)}</div>
    <p className="mb-2 mt-5 text-xs text-mute">{t("whosHere")}</p>
    {!l?.visitors.length ? <p className="text-sm text-mute">{t("liveEmpty")}</p> : <ul className="max-h-28 space-y-1.5 overflow-auto text-sm">{l.visitors.slice(0, 6).map((v, i) => <li key={i} className="flex justify-between gap-2"><span className="truncate">{pageName(v.p)} <span className="text-mute">· {t(v.d.toLowerCase() as "mobile")}</span></span><span className="flex-none text-xs text-mute">{place(v.c)} · {since(v.ss)}</span></li>)}</ul>}
  </Card>);
}

export function ActivityCard({ className }: { className?: string }) {
  const { l, since, place, t } = useLive();
  const msg = (f: Live["feed"][number]) => f.k === "visit" ? t("vFeed", { a: f.a === "Direct" ? t("direct") : f.a }) : f.k === "click" ? t("cFeed", { a: f.a.replace(/^.* › /, "") }) : t("oFeed", { a: f.a });
  return (<Card id="activity" title={t("latest")} className={className}>
    {!l?.feed.length ? <p className="py-6 text-sm text-mute">{t("noData")}</p> : <ul className="max-h-[300px] divide-y divide-white/[.06] overflow-auto text-sm">{l.feed.slice(0, 12).map((f, i) => <li key={f.t + "-" + i} className="flex items-center gap-3 py-2.5">
      <i className={cls("h-2 w-2 flex-none rounded-full", f.k === "order" ? "bg-acc" : f.k === "click" ? "bg-ink/60" : "bg-[#9bc38b]")} /><span className={cls("min-w-0 flex-1 truncate", f.k === "order" && "font-medium text-acc")}>{msg(f)}</span><span className="flex-none text-xs text-mute">{place(f.c)} · {since(f.t)}</span></li>)}</ul>}
  </Card>);
}
