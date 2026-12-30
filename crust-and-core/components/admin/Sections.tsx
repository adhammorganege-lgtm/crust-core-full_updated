"use client";
import { useEffect, useState } from "react";
import { products } from "@/data/products";
import type { Config, Order, Row, Stats } from "@/lib/analytics/types";
import { BarChart, Card, Chip, Heat, RankList, Seg, Tile, cls, usePageName, useUi } from "./parts";

const short = (slug: string) => products.find((p) => p.slug === slug)?.short ?? slug;
const itemsLabel = (items: Record<string, number>) => Object.entries(items).map(([s, q]) => `${short(s)} ×${q}`).join(" · ");
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : "–");
const field = "h-11 w-full rounded-xl bg-white/[.06] px-3.5 text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-acc/60";

/* ======================= ORDERS ======================= */
const PAID: Order["st"][] = ["paid", "shipped", "delivered"];
type Filter = "" | "paid" | "shipped" | "delivered" | "unpaid";
export function OrdersTab({ s, orders, cfg, onStatus, onSave }: { s: Stats; orders: Order[]; cfg: Config; onStatus: (id: string, st: Order["st"]) => void; onSave: (prices: Record<string, number>) => Promise<void> }) {
  const { t, N, lang, loc } = useUi(); const [f, setF] = useState<Filter>(""); const [all, setAll] = useState(false); const [draft, setDraft] = useState<Record<string, string>>({}); const [saved, setSaved] = useState(false);
  useEffect(() => { setDraft(Object.fromEntries(products.map((p) => [p.slug, cfg.prices[p.slug] ? String(cfg.prices[p.slug]) : ""]))); }, [cfg]);
  const cur = lang === "ar" ? "ج.م" : "EGP", M = (n: number) => `${N(n)} ${cur}`;
  const real = orders.filter((o) => PAID.includes(o.st)), revenue = real.reduce((a, o) => a + o.amount, 0), aov = real.length ? revenue / real.length : 0, pcs = real.reduce((a, o) => a + o.pieces, 0);
  const toShip = orders.filter((o) => o.st === "paid").length, unpaid = orders.filter((o) => o.st === "pending" || o.st === "failed").length;
  const added = s.funnel.find((x) => x.key === "add")?.count ?? 0, started = s.funnel.find((x) => x.key === "checkout")?.count ?? 0, lost = Math.max(0, added - started);
  const pairMap: Record<string, number> = {}; real.forEach((o) => { const k = Object.keys(o.items).sort(); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const key = `${short(k[i])} + ${short(k[j])}`; pairMap[key] = (pairMap[key] ?? 0) + 1; } });
  const pairs: Row[] = Object.entries(pairMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6);
  const shown = orders.filter((o) => !f || (f === "unpaid" ? !PAID.includes(o.st) : o.st === f)), list = all ? shown : shown.slice(0, 15);
  const noPrices = !Object.values(cfg.prices).some((v) => v > 0);
  const kpis: [string, string, string?, boolean?][] = [[t("orders"), N(real.length), `${N(pcs)} ${t("pieceWord")}`], [t("revenue"), M(revenue), t("exclShip"), true], [t("aov"), real.length ? M(aov) : "–"],
    [t("toShip"), N(toShip), t("toShipHint")], [t("unpaid"), N(unpaid), t("unpaidHint")], [t("abandoned"), added ? `${N(lost)} · ${pct(lost, added)}` : "–", t("abandonedHint")]];
  const when = (ms: number) => new Date(ms).toLocaleString(loc, { timeZone: s.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const stCls: Record<Order["st"], string> = { pending: "bg-white/10 text-mute", paid: "bg-acc/20 text-acc", shipped: "bg-[#9bc38b]/20 text-[#b6dca6]", delivered: "bg-[#9be7b0]/20 text-[#9be7b0]", failed: "bg-[#f4a3a3]/20 text-[#f4a3a3]", cancelled: "bg-white/10 text-mute" };
  const btn = "rounded-full px-3.5 py-1.5 text-xs transition", main = `${btn} bg-acc font-medium text-[#1b0d09]`, soft = `${btn} bg-white/[.07] text-mute hover:text-ink`;
  const actions = (o: Order) => o.st === "pending" ? <button className={soft} onClick={() => onStatus(o.id, "cancelled")}>{t("cancel")}</button> : o.st === "paid" ? <button className={main} onClick={() => onStatus(o.id, "shipped")}>{t("actShip")}</button>
    : o.st === "shipped" ? <><button className={cls(main, "me-2")} onClick={() => onStatus(o.id, "delivered")}>{t("actDeliver")}</button><button className={soft} onClick={() => onStatus(o.id, "paid")}>{t("actUndo")}</button></> : o.st === "delivered" ? <button className={soft} onClick={() => onStatus(o.id, "shipped")}>{t("actUndo")}</button> : o.st === "cancelled" ? <button className={soft} onClick={() => onStatus(o.id, "pending")}>{t("reopen")}</button> : null;
  return (<div className="grid grid-cols-12 gap-4 md:gap-5">
    <Card id="orders" title={t("ordersTitle")} className="col-span-12"><div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{kpis.map(([k, v, h, hi]) => <Tile key={k}><p className="text-sm text-mute">{k}</p><p className={cls("mt-2 font-serif text-3xl font-light tabular-nums", hi && "text-acc")}>{v}</p>{h && <p className="mt-1.5 text-xs leading-snug text-ink/50">{h}</p>}</Tile>)}</div>
      <div className="mb-4 mt-7 flex flex-wrap items-center justify-between gap-3"><h3 className="!font-sans !text-base !font-medium">{t("orderBook")}</h3><Seg value={f} onChange={setF} options={[["", t("all")], ["paid", t("st_paid")], ["shipped", t("st_shipped")], ["delivered", t("st_delivered")], ["unpaid", t("filterUnpaid")]]} /></div>
      {!list.length ? <p className="py-6 text-mute">{t("noOrders")}</p> : <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-sm tabular-nums"><thead className="text-mute"><tr>{[t("colWhen"), t("colCustomer"), t("colItems"), t("colDelivery"), t("colSource"), t("colStatus"), ""].map((h, i) => <th key={i} className="py-2 pe-4 text-start text-xs font-normal">{h}</th>)}</tr></thead>
        <tbody>{list.map((o) => <tr key={o.id} className="border-t border-white/[.07] align-top"><td className="whitespace-nowrap py-3.5 pe-4 text-mute">{when(o.t)}</td>
          <td className="pe-4"><span className="block">{o.cu.name}</span><a dir="ltr" href={`tel:+2${o.cu.phone}`} className="text-xs text-acc hover:underline">{o.cu.phone}</a><span className="block max-w-[180px] truncate text-xs text-mute" dir="ltr">{o.cu.email}</span></td>
          <td className="pe-4"><span>{itemsLabel(o.items)}</span><span className="block text-xs text-ink/55">{M(o.amount)} · {t("exclShip")}</span></td>
          <td className="pe-4"><span className="block">{o.cu.gov} · {o.cu.area}</span><span className="block max-w-[240px] text-xs leading-snug text-mute">{o.cu.address}</span>{o.cu.note && <span className="mt-1 block max-w-[240px] text-xs text-ink/70">“{o.cu.note}”</span>}</td>
          <td className="pe-4">{o.src}{o.cmp ? <span className="text-mute"> · {o.cmp}</span> : null}<span className="block text-xs text-mute">{t(o.dv.toLowerCase() as "mobile")}</span></td>
          <td className="pe-4"><span className={cls("whitespace-nowrap rounded-full px-2.5 py-1 text-xs", stCls[o.st])}>{t(("st_" + o.st) as "st_paid")}</span></td>
          <td className="whitespace-nowrap py-2.5 text-end">{actions(o)}</td></tr>)}</tbody></table></div>}
      {!all && shown.length > 15 && <button className="mt-4 self-start text-sm text-acc hover:underline" onClick={() => setAll(true)}>{t("showAll", { n: shown.length })}</button>}
      <p className="mt-5 text-xs text-mute">{t("refundNote")}</p></Card>
    <Card id="pairs" title={t("pairs")} className="col-span-12 lg:col-span-5">{pairs.length ? <ul className="space-y-2.5 text-sm">{pairs.map((p) => <li key={p.name} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[.045] px-4 py-3"><span>{p.name}</span><span className="text-mute">{t("orderCount", { n: p.count })}</span></li>)}</ul> : <p className="text-sm text-mute">{t("pairsEmpty")}</p>}</Card>
    <Card id="prices" title={t("pricesTitle")} className="col-span-12 lg:col-span-7"><p className="mb-4 text-sm text-mute">{t("priceHint")}</p>{noPrices && <p className="mb-4 rounded-xl bg-acc/15 p-3 text-sm text-acc">{t("noPrices")}</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{products.map((p) => <label key={p.slug} className="text-sm text-mute">{p.short}<input type="number" min="0" inputMode="decimal" value={draft[p.slug] ?? ""} placeholder={cur} aria-label={`${t("priceFor")}: ${p.name}`} onChange={(e) => { setSaved(false); setDraft({ ...draft, [p.slug]: e.target.value }); }} className={cls(field, "mt-1.5")} /></label>)}</div>
      <div className="mt-5 flex items-center gap-3"><button className="btn !min-h-[44px] !px-6" onClick={async () => { await onSave(Object.fromEntries(products.map((p) => [p.slug, Number(draft[p.slug]) || 0]))); setSaved(true); }}>{t("save")}</button>{saved && <span className="text-sm text-[#9be7b0]">{t("saved")}</span>}</div></Card>
  </div>);
}

/* ======================= MARKETING ======================= */
const SRC = ["instagram", "facebook", "whatsapp", "tiktok", "telegram", "google"];
export function MarketingTab({ s, orders }: { s: Stats; orders: Order[] }) {
  const { t, N } = useUi(); const [src, setSrc] = useState("instagram"), [cmp, setCmp] = useState(""), [copied, setCopied] = useState(false);
  const by = (key: "src" | "dv") => { const m: Record<string, number> = {}; orders.filter((o) => PAID.includes(o.st)).forEach((o) => (m[o[key]] = (m[o[key]] ?? 0) + 1)); return m; };
  const table = (rows: Row[], ord: Record<string, number>, label: (n: string) => string) => {
    const names = [...rows.map((r) => r.name), ...Object.keys(ord).filter((k) => !rows.some((r) => r.name === k))];
    return <div className="overflow-x-auto"><table className="w-full min-w-[320px] text-sm tabular-nums"><thead className="text-mute"><tr><th className="py-2 text-start text-xs font-normal" /><th className="text-start text-xs font-normal">{t("colVisits")}</th><th className="text-start text-xs font-normal">{t("colOrders")}</th><th className="text-start text-xs font-normal">{t("colConv")}</th></tr></thead>
      <tbody>{names.map((n) => { const v = rows.find((r) => r.name === n)?.count ?? 0, o = ord[n] ?? 0; return <tr key={n} className="border-t border-white/[.07]"><td className="py-3 pe-3">{label(n)}</td><td>{N(v)}</td><td className="text-acc">{N(o)}</td><td className="text-mute">{pct(o, v)}</td></tr>; })}</tbody></table></div>;
  };
  const url = typeof window === "undefined" ? "" : `${location.origin}/?utm_source=${encodeURIComponent(src.trim() || "link")}${cmp.trim() ? `&utm_campaign=${encodeURIComponent(cmp.trim().toLowerCase().replace(/\s+/g, "-"))}` : ""}`;
  const sumB = s.browsers.reduce((a, r) => a + r.count, 0) || 1, sumO = s.os.reduce((a, r) => a + r.count, 0) || 1;
  const line = [s.browsers.slice(0, 3).map((r) => `${r.name} ${Math.round((r.count / sumB) * 100)}%`).join(" · "), s.os.slice(0, 3).map((r) => `${r.name} ${Math.round((r.count / sumO) * 100)}%`).join(" · ")].filter(Boolean).join("  |  ");
  return (<div className="grid grid-cols-12 gap-4 md:gap-5">
    <Card id="srcTable" title={t("srcTable")} className="col-span-12 lg:col-span-7">{s.sources.length || orders.length ? table(s.sources, by("src"), (n) => (n === "Direct" ? t("direct") : n)) : <p className="text-sm text-mute">{t("noData")}</p>}</Card>
    <Card id="devices" title={t("devTable")} className="col-span-12 lg:col-span-5">{s.devices.length ? table(s.devices, by("dv"), (n) => t(n.toLowerCase() as "mobile")) : <p className="text-sm text-mute">{t("noData")}</p>}{line && <p dir="ltr" className="mt-4 text-xs leading-6 text-mute">{line}</p>}</Card>
    <Card id="linkBuilder" title={t("linkBuilder")} className="col-span-12"><p className="mb-5 max-w-2xl text-sm text-mute">{t("linkHint")}</p>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_2fr]"><label className="text-sm text-mute">{t("lbSource")}<select value={SRC.includes(src) ? src : "other"} onChange={(e) => setSrc(e.target.value === "other" ? "" : e.target.value)} className={cls(field, "mt-1.5 [color-scheme:dark]")}>{SRC.map((x) => <option key={x} value={x}>{x}</option>)}<option value="other">…</option></select>
        {!SRC.includes(src) && <input value={src} onChange={(e) => setSrc(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))} placeholder="newsletter" dir="ltr" className={cls(field, "mt-2")} />}</label>
        <label className="text-sm text-mute">{t("lbCampaign")}<input value={cmp} onChange={(e) => setCmp(e.target.value.replace(/[^a-zA-Z0-9 _-]/g, ""))} dir="ltr" className={cls(field, "mt-1.5")} /></label>
        <div className="text-sm text-mute"><span>URL</span><div className="mt-1.5 flex gap-2"><p dir="ltr" className="flex min-h-[44px] min-w-0 flex-1 items-center break-all rounded-xl bg-white/[.04] px-3.5 py-2 text-ink/80">{url}</p>
          <button className="btn !min-h-[44px] flex-none !px-5" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} }}>{copied ? t("lbCopied") : t("lbCopy")}</button></div></div></div></Card>
  </div>);
}

/* ======================= BEHAVIOUR ======================= */
export function BehaviourTab({ s }: { s: Stats }) {
  const { t, N } = useUi(); const pageName = usePageName(); const [zone, setZone] = useState(""); const [q, setQ] = useState(""); const [more, setMore] = useState(false);
  const clicks = s.clicks.filter((c) => (!zone || c.zone === zone) && (!q || c.label.toLowerCase().includes(q.toLowerCase()))), list = more ? clicks.slice(0, 40) : clicks.slice(0, 10);
  const loc = useLocale(); const weekRows = [6, 0, 1, 2, 3, 4, 5].map((idx) => ({ idx, name: new Date(Date.UTC(2024, 0, 7 + idx)).toLocaleDateString(loc, { weekday: "short", timeZone: "UTC" }) }));
  const h12 = useH12();
  return (<div className="grid grid-cols-12 gap-4 md:gap-5">
    <Card id="clicks" title={t("whatTheyClick")} className="col-span-12 lg:col-span-8" aside={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label={t("search")} className={cls(field, "!h-9 w-44 !text-sm")} />}>
      <div className="mb-5 flex flex-wrap gap-2"><Chip on={!zone} onClick={() => setZone("")}>{t("allSections")}</Chip>{s.zones.map((z) => <Chip key={z.name} on={zone === z.name} onClick={() => setZone(zone === z.name ? "" : z.name)}>{z.name} · {N(z.count)}</Chip>)}</div>
      {!list.length ? <p className="text-mute">{t("noClicks")}</p> : <ol className="divide-y divide-white/[.07]">{list.map((c) => <li key={c.id} className="py-3"><div className="flex items-baseline justify-between gap-3"><span className="min-w-0"><span className="block truncate text-[15px]">{c.label}</span><span className="text-xs text-mute">{c.zone}</span></span><span className="flex-none font-serif text-2xl tabular-nums">{N(c.count)}</span></div>
        <div className="mt-2 h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-acc" style={{ width: `${(c.count / clicks[0].count) * 100}%` }} /></div></li>)}</ol>}
      {clicks.length > 10 && <button className="mt-4 self-start text-sm text-acc hover:underline" onClick={() => setMore(!more)}>{more ? t("less") : t("more")}</button>}</Card>
    <Card id="exits" title={t("exits")} className="col-span-12 lg:col-span-4"><p className="mb-4 text-sm text-mute">{t("exitsNote")}</p><RankList rows={s.exits.map((e) => ({ ...e, name: pageName(e.name) }))} empty={t("noData")} /></Card>
    <Card id="scroll" title={t("scroll")} className="col-span-12 lg:col-span-6"><p className="mb-4 text-sm text-mute">{t("scrollNote")}</p>{!s.scroll.length ? <p className="text-sm text-mute">{t("noData")}</p> : <div className="space-y-5">{s.scroll.map((p) => <div key={p.path}><p className="mb-2 text-sm">{pageName(p.path)}</p><div className="grid grid-cols-4 gap-2" dir="ltr">{p.d.map((c, i) => { const v = Math.min(100, Math.round((c / p.views) * 100)); return <div key={i} className="text-center"><div className="relative h-14 overflow-hidden rounded-xl bg-white/[.06]"><div className="absolute inset-x-0 bottom-0 bg-acc" style={{ height: `${v}%` }} /></div><p className="mt-1 text-xs tabular-nums text-mute">{[25, 50, 75, 100][i]}% · {v}%</p></div>; })}</div></div>)}</div>}</Card>
    <Card id="speed" title={t("speed")} className="col-span-12 lg:col-span-6"><p className="mb-4 text-sm text-mute">{t("speedNote")}</p>{!s.speed.length ? <p className="text-sm text-mute">{t("noData")}</p> : <div className="space-y-6">{s.speed.map((d) => <div key={d.device}><p className="flex justify-between text-sm"><span>{t(d.device.toLowerCase() as "mobile")}</span><span className="text-mute">{t("avgLoad")} {(d.avg / 1000).toFixed(1)}s · {t("loads", { n: d.n })}</span></p>
      <div className="mt-2.5 flex h-3 overflow-hidden rounded-full bg-white/[.07]" dir="ltr"><div className="bg-[#9be7b0]" style={{ width: `${(d.good / d.n) * 100}%` }} /><div className="bg-acc" style={{ width: `${(d.ok / d.n) * 100}%` }} /><div className="bg-[#f4a3a3]" style={{ width: `${(d.poor / d.n) * 100}%` }} /></div>
      <p className="mt-1.5 text-xs text-mute">{t("good")} {N(d.good)} · {t("ok")} {N(d.ok)} · {t("poor")} {N(d.poor)}</p></div>)}</div>}</Card>
    <Card id="heat" title={t("heat")} className="col-span-12" aside={<span className="text-sm text-mute">{t("tzNote", { tz: s.tz })}</span>}><Heat grid={s.heat} rows={weekRows} hourLabel={h12} /></Card>
  </div>);
}
export function useLocale() { return useUi().loc; }
export function useH12() { const { lang } = useUi(); return (h: number) => `${h % 12 || 12} ${lang === "ar" ? (h < 12 ? "ص" : "م") : h < 12 ? "AM" : "PM"}`; }
void BarChart;
