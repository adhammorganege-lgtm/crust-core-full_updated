"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/data/products";
import { addDays, dayKey } from "@/lib/analytics/time";
import type { Config, Order, Stats } from "@/lib/analytics/types";
import { ActivityCard, LiveCard, LiveProvider, beep } from "./Live";
import { BehaviourTab, MarketingTab, OrdersTab, useH12 } from "./Sections";
import { makeT, type Lang } from "./i18n";
import { AreaChart, BarChart, Bubbles, Calendar, Card, Chip, HelpDialog, Pill, PillBars, RankList, Seg, Stat, Tile, Ui, cls } from "./parts";

type Metric = "visitors" | "sessions" | "pageviews" | "clicks" | "orders" | "revenue";
type Preset = "today" | "lifetime" | "custom";
type Tab = "overview" | "orders" | "marketing" | "behaviour";
const TABS: Tab[] = ["overview", "orders", "marketing", "behaviour"];
const todayRange = (today: string) => ({ from: today, to: today });

export default function Dashboard() {
  const [lang, setLang] = useState<Lang>("en"); const t = useMemo(() => makeT(lang), [lang]);
  const loc = lang === "ar" ? "ar-EG-u-nu-latn" : "en"; const nf = useMemo(() => new Intl.NumberFormat(loc), [loc]); const N = useCallback((n: number) => nf.format(Math.round(n)), [nf]);
  const [tab, setTab] = useState<Tab>("overview"); const [help, setHelp] = useState<{ id: string; title: string } | null>(null); const [menu, setMenu] = useState(false);
  const [preset, setPreset] = useState<Preset>("today"); const [r, setR] = useState(() => todayRange(dayKey())); const [metric, setMetric] = useState<Metric>("visitors");
  const [s, setS] = useState<Stats | null>(null); const [err, setErr] = useState(false); const [table, setTable] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]); const [cfg, setCfg] = useState<Config>({ prices: {} }); const [countMe, setCountMe] = useState(false); const [alerts, setAlerts] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null); const group = s?.group ?? "day";

  useEffect(() => {
    const l = localStorage.getItem("cc_dash_lang"); if (l === "ar" || l === "en") setLang(l); setAlerts(localStorage.getItem("cc_dash_alerts") === "1");
    const h = location.hash.slice(1) as Tab; if (TABS.includes(h)) setTab(h);
    fetch("/api/admin/count-me").then((x) => x.json()).then((j) => setCountMe(!!j.on)).catch(() => {});
  }, []);
  useEffect(() => { document.documentElement.lang = lang; localStorage.setItem("cc_dash_lang", lang); }, [lang]);
  useEffect(() => { if (!menu) return; const f = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); }; const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false); document.addEventListener("mousedown", f); addEventListener("keydown", k); return () => { document.removeEventListener("mousedown", f); removeEventListener("keydown", k); }; }, [menu]);

  const qs = preset === "lifetime" ? "lifetime=1" : `from=${r.from}&to=${r.to}`;
  const slow = preset === "lifetime" || (Date.parse(r.to) - Date.parse(r.from)) / 864e5 > 30; // long ranges refresh less often to save storage reads
  const load = useCallback(async () => {
    try {
      const [res, ro] = await Promise.all([fetch(`/api/admin/stats?${qs}`, { cache: "no-store" }), fetch(`/api/admin/orders?${qs}`, { cache: "no-store" })]);
      if (res.status === 401) { location.href = "/admin/login"; return; } if (!res.ok) throw new Error();
      setS(await res.json()); setErr(false); if (ro.ok) { const j = await ro.json(); setOrders(j.orders); setCfg(j.config); }
    } catch { setErr(true); }
  }, [qs]);
  useEffect(() => { load(); const id = setInterval(() => document.visibilityState === "visible" && load(), slow ? 300_000 : 30_000); return () => clearInterval(id); }, [load, slow]);

  const setStatus = async (id: string, status: Order["st"]) => { const res = await fetch("/api/admin/orders", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status }) }); if (res.ok) { const { order } = await res.json(); setOrders((os) => os.map((o) => (o.id === id ? order : o))); } };
  const saveCfg = async (prices: Record<string, number>) => { const res = await fetch("/api/admin/settings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prices }) }); if (res.ok) setCfg((await res.json()).config); };
  const toggleCountMe = async () => { const on = !countMe; setCountMe(on); await fetch("/api/admin/count-me", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ on }) }); };
  const toggleAlerts = async () => { const on = !alerts; if (on) { try { await Notification.requestPermission(); } catch {} beep(); } setAlerts(on); localStorage.setItem("cc_dash_alerts", on ? "1" : "0"); };
  const go = (x: Tab) => { setTab(x); history.replaceState(null, "", "#" + x); };

  const today = s?.today ?? dayKey(), minDay = s?.first ?? addDays(today, -89); const shown = preset === "lifetime" && s ? s.range : r;
  const pick = (p: Preset) => { if (p === "today") { setPreset("today"); setR(todayRange(s?.today ?? dayKey())); } else if (p === "lifetime") setPreset("lifetime"); else { setR(shown); setPreset("custom"); } };
  const fday = (k: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(k + "T12:00:00Z").toLocaleDateString(loc, { timeZone: "UTC", ...o });
  const label = (b: { key: string; from: string; to: string }, long = false) => group === "month" ? fday(b.key + "-01", { month: "short", year: "numeric" }) : group === "day" ? fday(b.from, long ? { weekday: "short", day: "numeric", month: "short" } : undefined) : `${fday(b.from)} – ${fday(b.to)}`;
  const h12 = useH12Local(lang);
  const T = s?.totals, P = s?.prevTotals; const isDay = !!s && s.range.days === 1;
  const metrics: [Metric, string][] = [["visitors", t("visitors")], ["sessions", t("visits")], ["pageviews", t("pageviews")], ["clicks", t("clicks")], ["orders", t("orders")], ["revenue", t("revenueShort")]];
  const mm = (sec: number) => sec >= 60 ? `${Math.floor(sec / 60)}${t("min")} ${Math.round(sec % 60)}${t("sec")}` : `${Math.round(sec)}${t("sec")}`;
  const ratio = (a: number, b: number) => (b ? a / b : 0);
  const key = T && P ? [
    { k: t("pageviews"), v: N(T.pageviews), c: T.pageviews, p: P.pageviews }, { k: t("pagesPerVisit"), v: T.sessions ? (T.pageviews / T.sessions).toFixed(1) : "–", c: ratio(T.pageviews, T.sessions), p: ratio(P.pageviews, P.sessions) },
    { k: t("avgTime"), v: T.sessions ? mm(T.durSec / T.sessions) : "–", c: ratio(T.durSec, T.sessions), p: ratio(P.durSec, P.sessions) }, { k: t("engagement"), v: T.sessions ? Math.round((T.engaged / T.sessions) * 100) + "%" : "–", c: ratio(T.engaged, T.sessions), p: ratio(P.engaged, P.sessions) },
    { k: t("returning"), v: T.visitors ? Math.round(((T.visitors - T.newVisitors) / T.visitors) * 100) + "%" : "–", c: 0, p: 0 }, { k: t("clicks"), v: N(T.clicks), c: T.clicks, p: P.clicks },
    { k: t("orders"), v: N(T.orders), c: T.orders, p: P.orders }, { k: t("revenueShort"), v: `${N(T.revenue)} ${lang === "ar" ? "ج.م" : "EGP"}`, c: T.revenue, p: P.revenue }, { k: t("pieces"), v: N(T.pieces), c: T.pieces, p: P.pieces }] : [];
  const weekOrder = [6, 0, 1, 2, 3, 4, 5]; const dayNames = weekOrder.map((i) => new Date(Date.UTC(2024, 0, 7 + i)).toLocaleDateString(loc, { weekday: "short", timeZone: "UTC" }));
  const weekData = s ? weekOrder.map((i, k) => ({ label: dayNames[k], value: s.heat[i].reduce((a, b) => a + b, 0) })) : [];
  const funnelMax = s?.funnel[0]?.count || 0; const marks = useMemo(() => new Set(s && s.group === "day" ? s.series.filter((b) => b.visitors > 0).map((b) => b.from) : []), [s]);
  const chartA = !s ? [] : isDay ? s.hours : s.series.map((b) => b[metric]); const chartB = !s || isDay ? undefined : s.series.map((b) => b[metric === "orders" ? "visitors" : "orders"]);
  const chartLabels = !s ? [] : isDay ? s.hours.map((_, h) => h12(h)) : s.series.map((b) => label(b, true));
  const flavors = s ? [...s.flavors].sort((a, b) => b.pieces - a.pieces || b.adds - a.adds || b.views - a.views) : [];
  const tabNames: Record<Tab, string> = { overview: t("tabOverview"), orders: t("tabOrders"), marketing: t("tabMarketing"), behaviour: t("tabBehaviour") };
  const menuItem = "flex w-full items-center justify-between gap-6 rounded-xl px-3.5 py-2.5 text-start text-sm hover:bg-white/[.07]";
  const sw = (on: boolean) => <span className={cls("relative h-5 w-9 flex-none rounded-full transition", on ? "bg-acc" : "bg-white/15")}><i className={cls("absolute top-0.5 h-4 w-4 rounded-full bg-ink transition-all", on ? "start-[18px]" : "start-0.5")} /></span>;

  return (<Ui.Provider value={{ t, lang, loc, N, help: (id, title) => setHelp({ id, title }) }}>
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-[100svh] bg-[radial-gradient(70%_40%_at_50%_-5%,rgba(232,164,90,.13),transparent)]">
      <div className="mx-auto max-w-[1360px] px-4 pb-20 pt-5 md:px-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-4">
          <p className="font-serif text-[26px] font-semibold leading-none">Crust <i className="font-light text-acc">&amp;</i> Core</p>
          <nav aria-label={t("tabs")} className="order-3 w-full overflow-x-auto md:order-none md:w-auto"><div className="inline-flex min-w-max rounded-full bg-white/[.06] p-1.5 ring-1 ring-white/[.06]">{TABS.map((x) => <button key={x} onClick={() => go(x)} aria-current={tab === x ? "page" : undefined} className={cls("min-h-[42px] rounded-full px-3.5 text-sm transition md:px-7 md:text-[15px]", tab === x ? "bg-ink font-medium text-[#1b0d09]" : "text-mute hover:text-ink")}>{tabNames[x]}</button>)}</div></nav>
          <div className="flex items-center gap-2.5">{countMe && <span className="hidden items-center gap-2 rounded-full bg-acc/15 px-3.5 py-2 text-xs text-acc sm:flex"><i className="h-2 w-2 rounded-full bg-acc" />{t("countingOn")}</span>}
            <div ref={menuRef} className="relative"><button onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu" className="flex min-h-[46px] items-center gap-3 rounded-full bg-white/[.06] py-1.5 pe-4 ps-1.5 ring-1 ring-white/[.06] hover:bg-white/10"><span className="grid h-9 w-9 place-items-center rounded-full bg-acc font-serif text-lg font-semibold text-[#1b0d09]">C</span><span className="text-sm">{t("owner")}</span><span className="text-xs text-mute">▾</span></button>
              {menu && <div role="menu" className="absolute end-0 z-40 mt-2 w-72 rounded-3xl bg-[#241510] p-2 shadow-2xl ring-1 ring-white/10">
                <button role="menuitem" className={menuItem} onClick={toggleCountMe}><span>{t("countMe")}<span className="block text-xs text-mute">{t("countMeHint")}</span></span>{sw(countMe)}</button>
                <button role="menuitem" className={menuItem} onClick={toggleAlerts}><span>{t("alertsBtn")}</span>{sw(alerts)}</button>
                <button role="menuitem" className={menuItem} onClick={() => setLang(lang === "en" ? "ar" : "en")}><span>{t("menuLang")}</span><span className="text-mute">{lang === "en" ? "العربية" : "English"}</span></button>
                <a role="menuitem" className={menuItem} href={`/api/admin/export?from=${shown.from}&to=${shown.to}&group=day`}><span>{t("menuExport")}</span></a>
                <button role="menuitem" className={cls(menuItem, "text-rose-300")} onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.href = "/admin/login"; }}>{t("signOut")}</button></div>}</div></div>
        </header>

        {s && !s.storage.persistent && <p role="alert" className="mb-5 rounded-2xl bg-rose-500/15 p-4 text-sm text-rose-200">{t("warnMem")}</p>}
        {err && <p role="alert" className="mb-5 text-sm text-rose-300">{t("error")} <button className="underline" onClick={load}>{t("retry")}</button></p>}

        <LiveProvider alerts={alerts}>
          {tab === "overview" && <div className="grid grid-cols-12 gap-4 md:gap-5">
            <LiveCard className="col-span-12 md:col-span-6 lg:col-span-3" />
            <Card id="visitors" title={t("cVisitors")} className="col-span-12 lg:col-span-6 lg:order-none" aside={<Seg value={preset} onChange={pick} label={t("period")} options={[["today", t("today")], ["lifetime", t("lifetime")], ["custom", t("range")]]} />}>
              {!s ? <p className="py-24 text-center text-mute">{t("loading")}</p> : <>
                <div className="mb-6 flex flex-wrap gap-x-12 gap-y-5"><Stat big label={t("uniqueVisitors")} value={N(T!.visitors)} pill={!s.lifetime && <Pill cur={T!.visitors} prev={P!.visitors} />} /><Stat big label={t("visits")} value={N(T!.sessions)} pill={!s.lifetime && <Pill cur={T!.sessions} prev={P!.sessions} />} /></div>
                {isDay ? <p className="mb-3 text-sm text-mute">{t("pvByHour")}</p> : <div className="mb-4 flex flex-wrap items-center gap-2"><div className="flex flex-wrap gap-2">{metrics.map(([m, l]) => <Chip key={m} on={metric === m} onClick={() => setMetric(m)} className="!min-h-[32px] !px-3.5 !text-xs">{l}</Chip>)}</div>
                  <span className="ms-auto flex items-center gap-3 text-xs text-mute"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-acc" />{metrics.find((m) => m[0] === metric)![1]}</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-ink" />{metric === "orders" ? t("visitors") : t("orders")}</span></span></div>}
                <AreaChart a={chartA} b={chartB} labels={chartLabels} aName={isDay ? t("pageviews") : metrics.find((m) => m[0] === metric)![1]} bName={metric === "orders" ? t("visitors") : t("orders")} fmt={N} />
                {!isDay && <><button className="mt-4 self-start text-sm text-acc hover:underline" onClick={() => setTable(!table)}>{table ? t("hideTable") : t("showTable")}</button>
                  {table && <div className="mt-3 max-h-[360px] overflow-auto"><table className="w-full min-w-[520px] text-sm tabular-nums"><thead className="sticky top-0 bg-[#1c110d] text-mute"><tr>{[t("period1"), t("visitors"), t("visits"), t("pageviews"), t("clicks"), t("orders")].map((h, i) => <th key={i} className="py-2 pe-4 text-start text-xs font-normal">{h}</th>)}</tr></thead>
                    <tbody>{[...s.series].reverse().map((b) => <tr key={b.key} className="border-t border-white/[.07]"><td className="py-2 pe-4">{label(b, true)}</td><td className="pe-4">{N(b.visitors)}</td><td className="pe-4">{N(b.sessions)}</td><td className="pe-4">{N(b.pageviews)}</td><td className="pe-4">{N(b.clicks)}</td><td>{N(b.orders)}</td></tr>)}</tbody></table></div>}</>}</>}
            </Card>
            <Card id="calendar" title={t("cCalendar")} className="col-span-12 md:col-span-6 lg:col-span-3"><Calendar min={minDay} max={today} from={shown.from} to={shown.to} marks={marks} onPick={(a, b) => { setR({ from: a, to: b }); setPreset(a === b && a === today ? "today" : "custom"); }} />
              <div className="mt-auto pt-5"><div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[.06] p-4 ring-1 ring-white/[.06]"><div className="min-w-0"><p className="font-serif text-4xl font-light tabular-nums">{s ? N(s.totals.visitors) : "–"}</p><p className="mt-1 text-xs leading-snug text-mute">{t("selectedVisitors")}</p></div>
                <span aria-hidden className="grid h-11 w-11 flex-none place-items-center rounded-full bg-white/[.08]"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#f6ead9" strokeWidth="1.6" strokeLinecap="round"><path d="M3 15V9M7.5 15V3M12 15v-4M16 15H2" /></svg></span></div></div></Card>

            <Card id="keynums" title={t("cKey")} className="col-span-12 lg:col-span-7" aside={s && !s.lifetime && <span className="text-xs text-mute">{s.range.days === 1 ? t("compare1") : t("compare", { n: s.range.days })}</span>}>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{key.map((x) => <Tile key={x.k}><p className="text-sm text-mute">{x.k}</p><div className="mt-2 flex flex-wrap items-center gap-2"><span className="font-serif text-3xl font-light tabular-nums">{x.v}</span>{s && !s.lifetime && x.k !== t("returning") && <Pill cur={x.c} prev={x.p} />}</div></Tile>)}</div></Card>
            <ActivityCard className="col-span-12 lg:col-span-5" />

            <Card id="funnel" title={t("funnel")} className="col-span-12 lg:col-span-4">{!s ? null : <ol className="space-y-5">{s.funnel.map((f, i) => { const prev = i ? s.funnel[i - 1].count : 0, drop = i > 0 && prev > 0 && f.count < prev ? Math.round((1 - f.count / prev) * 100) : 0; return <li key={f.key}><div className="flex items-baseline justify-between gap-3 text-sm"><span>{t(("f_" + f.key) as "f_paid")}</span><span className="tabular-nums text-mute"><span className="font-serif text-xl text-ink">{N(f.count)}</span>{drop > 0 && <span className="ms-2 text-xs text-[#f4a3a3]">−{drop}%</span>}</span></div>
              <div className="mt-2 h-2.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-acc" style={{ width: `${funnelMax ? Math.min(100, Math.max(f.count ? 2 : 0, (f.count / funnelMax) * 100)) : 0}%`, opacity: 1 - i * 0.13 }} /></div></li>; })}</ol>}</Card>
            <Card id="days" title={t("cDays")} className="col-span-12 md:col-span-6 lg:col-span-4">{s && <PillBars data={weekData} />}</Card>
            <Card id="hours" title={t("cHours")} className="col-span-12 md:col-span-6 lg:col-span-4">{s && <BarChart data={s.hours.map((v, h) => ({ label: h12(h), sub: h12(h), value: v }))} fmt={N} h={190} every={3} />}</Card>

            <Card id="flavors" title={t("flavors")} className="col-span-12 lg:col-span-5"><ul className="space-y-2.5">{flavors.map((f) => { const p = products.find((x) => x.slug === f.slug)!; return <li key={f.slug} className="flex items-center gap-3.5 rounded-2xl bg-white/[.045] p-2.5 pe-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.images[0]} alt="" loading="lazy" className="h-14 w-14 flex-none rounded-xl object-cover" />
              <div className="min-w-0 flex-1"><p className="truncate text-[15px]">{f.name}</p><p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-mute"><span>{N(f.views)} {t("views")}</span><span>{N(f.adds)} {t("adds")}</span></p></div>
              <div className="flex-none rounded-xl bg-white/[.06] px-3.5 py-2 text-center"><p className="font-serif text-2xl leading-none tabular-nums text-acc">{N(f.pieces)}</p><p className="mt-1 text-[10px] text-mute">{t("ordered")}</p></div></li>; })}</ul></Card>
            <Card id="sources" title={t("cSources")} className="col-span-12 md:col-span-7 lg:col-span-4">{s && (s.sources.length ? <Bubbles rows={s.sources} name={(n) => (n === "Direct" ? t("direct") : n)} /> : <p className="text-sm text-mute">{t("noData")}</p>)}</Card>
            <Card id="cities" title={t("cCities")} className="col-span-12 md:col-span-5 lg:col-span-3">{s && <RankList rows={s.cities.slice(0, 6)} empty={t("noData")} />}</Card>
          </div>}

          {tab === "orders" && s && <OrdersTab s={s} orders={orders} cfg={cfg} onStatus={setStatus} onSave={saveCfg} />}
          {tab === "marketing" && s && <MarketingTab s={s} orders={orders} />}
          {tab === "behaviour" && s && <BehaviourTab s={s} />}
          {tab !== "overview" && !s && <p className="py-24 text-center text-mute">{t("loading")}</p>}
        </LiveProvider>

        <footer className="mt-10 text-center text-xs leading-6 text-mute"><p>{t("privacy")}</p>{s && <p>{s.storage.mode === "upstash" ? t("upstashNote") : s.storage.persistent ? t("fileNote") : null}</p>}</footer>
      </div>
    </div>
    {help && <HelpDialog id={help.id} title={help.title} onClose={() => setHelp(null)} />}
  </Ui.Provider>);
}
function useH12Local(lang: Lang) { return (h: number) => `${h % 12 || 12} ${lang === "ar" ? (h < 12 ? "ص" : "م") : h < 12 ? "AM" : "PM"}`; }
void useH12;
