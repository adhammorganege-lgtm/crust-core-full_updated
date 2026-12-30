import { products } from "@/data/products";
import { TIMEZONE } from "@/lib/constants";
import { run, storageInfo, type Cmd } from "./redis";
import { addDays, daysBetween, dayKey, isDayKey, weekdayOf } from "./time";
import { LIVE_WINDOW_MS, type Bucket, type FeedItem, type Group, type Live, type LiveVisitor, type Row, type Stats, type Totals } from "./types";

const num = (v: unknown) => Number(v) || 0;
const obj = (a: unknown) => { const o: Record<string, number> = {}; if (Array.isArray(a)) for (let i = 0; i < a.length; i += 2) o[a[i]] = num(a[i + 1]); return o; };
const FIELDS = ["pv", "sess", "eng", "dur", "clk", "po", "pp", "rev", "co"];
const top = (m: Record<string, number> | undefined, n: number): Row[] => Object.entries(m ?? {}).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, n);

function buckets(days: string[], group: Group) {
  const out: { key: string; days: string[] }[] = [];
  for (const d of days) {
    // Weeks start on Saturday (Egypt's week); months are calendar months.
    const key = group === "day" ? d : group === "week" ? addDays(d, -((weekdayOf(d) + 1) % 7)) : group === "month" ? d.slice(0, 7) : "all";
    const last = out[out.length - 1]; if (last && last.key === key) last.days.push(d); else out.push({ key, days: [d] });
  }
  return out;
}

export const MAX_DAYS = 730;
/** First day we ever recorded a visit (for "Lifetime"). Falls back to 90 days ago for data collected before this marker existed. */
export async function getFirstDay(): Promise<string> { const f = (await run([["HMGET", "cfg", "first"]]))[0]?.[0]; const floor = addDays(dayKey(), -(MAX_DAYS - 1)); const d = isDayKey(f) ? f : addDays(dayKey(), -89); return d < floor ? floor : d; }

export async function getStats(fromIn: unknown, toIn: unknown, groupIn: unknown, lifetime = false): Promise<Stats> {
  const today = dayKey(); const first = await getFirstDay();
  let to = isDayKey(toIn) && toIn <= today ? toIn : today; let from = isDayKey(fromIn) ? fromIn : addDays(to, -29);
  if (lifetime) { from = first; to = today; }
  if (from > to) from = to; if (daysBetween(from, to).length > MAX_DAYS) from = addDays(to, -(MAX_DAYS - 1));
  const days = daysBetween(from, to), n = days.length, prevTo = addDays(from, -1), prevFrom = addDays(prevTo, -(n - 1)), prevDays = lifetime ? [] : daysBetween(prevFrom, prevTo);
  // Chart granularity is automatic: daily up to ~3 months, then weekly, then monthly.
  const group: Group = ["day", "week", "month", "all"].includes(String(groupIn)) ? (groupIn as Group) : n <= 92 ? "day" : n <= 400 ? "week" : "month";
  const bk = buckets(days, group); const U = (ds: string[]) => ["PFCOUNT", ...ds.map((d) => `u:${d}`)] as Cmd; const F = (s: string) => ["PFCOUNT", ...days.map((d) => `f:${s}:${d}`)] as Cmd;
  const cmds: Cmd[] = [...days.map((d): Cmd => ["HGETALL", `d:${d}`]), ...bk.map((b) => U(b.days)), U(days), ["PFCOUNT", ...days.map((d) => `n:${d}`)],
    ...["collection", "product", "order", "add", "checkout", "paid"].map(F), ...prevDays.map((d): Cmd => ["HMGET", `d:${d}`, ...FIELDS]), prevDays.length ? U(prevDays) : (["PFCOUNT", "u:none"] as Cmd),
    ...[[today], daysBetween(first, today)].map(U)];
  const r = await run(cmds); let i = 0;
  const hashes = days.map(() => obj(r[i++])); const bVis = bk.map(() => num(r[i++])); const uniq = num(r[i++]), uNew = num(r[i++]); const fn = [0, 1, 2, 3, 4, 5].map(() => num(r[i++]));
  const prevRows = prevDays.map(() => r[i++] as (string | null)[]); const prevVisitors = num(r[i++]); const snap = [0, 1].map(() => num(r[i++]));

  const T: Totals = { visitors: uniq, newVisitors: uNew, sessions: 0, pageviews: 0, engaged: 0, durSec: 0, clicks: 0, orders: 0, pieces: 0, revenue: 0, checkouts: 0 };
  const maps: Record<string, Record<string, number>> = {}; const heat = Array.from({ length: 7 }, () => Array(24).fill(0)); const hours: number[] = Array(24).fill(0);
  const dayBucket = new Map<string, number>(); bk.forEach((b, bi) => b.days.forEach((d) => dayBucket.set(d, bi)));
  const series: Bucket[] = bk.map((b, bi) => ({ key: b.key, from: b.days[0], to: b.days[b.days.length - 1], visitors: bVis[bi], sessions: 0, pageviews: 0, clicks: 0, orders: 0, pieces: 0, revenue: 0 }));
  days.forEach((d, di) => {
    const h = hashes[di], s = series[dayBucket.get(d)!];
    T.sessions += h.sess ?? 0; T.pageviews += h.pv ?? 0; T.engaged += h.eng ?? 0; T.durSec += h.dur ?? 0; T.clicks += h.clk ?? 0; T.orders += h.po ?? 0; T.pieces += h.pp ?? 0; T.revenue += (h.rev ?? 0) / 100; T.checkouts += h.co ?? 0;
    s.sessions += h.sess ?? 0; s.pageviews += h.pv ?? 0; s.clicks += h.clk ?? 0; s.orders += h.po ?? 0; s.pieces += h.pp ?? 0; s.revenue += (h.rev ?? 0) / 100;
    for (const [f, v] of Object.entries(h)) {
      const k = f.indexOf(":"); if (k < 0) continue; const p = f.slice(0, k), name = f.slice(k + 1);
      if (p === "hr") { hours[+name] += v; heat[weekdayOf(d)][+name] += v; } else (maps[p] ??= {})[name] = ((maps[p] ??= {})[name] ?? 0) + v;
    }
  });
  const P: Totals = { visitors: prevVisitors, newVisitors: 0, sessions: 0, pageviews: 0, engaged: 0, durSec: 0, clicks: 0, orders: 0, pieces: 0, revenue: 0, checkouts: 0 };
  for (const row of prevRows) { P.pageviews += num(row?.[0]); P.sessions += num(row?.[1]); P.engaged += num(row?.[2]); P.durSec += num(row?.[3]); P.clicks += num(row?.[4]); P.orders += num(row?.[5]); P.pieces += num(row?.[6]); P.revenue += num(row?.[7]) / 100; P.checkouts += num(row?.[8]); }

  const ck = Object.entries(maps.ck ?? {}).map(([id, count]) => { const k = id.indexOf(" › "); return { id, zone: k < 0 ? "Page" : id.slice(0, k), label: k < 0 ? id : id.slice(k + 3), count }; }).sort((a, b) => b.count - a.count);
  const zones: Record<string, number> = {}; ck.forEach((x) => (zones[x.zone] = (zones[x.zone] ?? 0) + x.count));
  const flavors = products.map((p) => ({ slug: p.slug, name: p.name, views: maps.pg?.[`/products/${p.slug}`] ?? 0, adds: maps.ck?.[`Order page › Add · ${p.name}`] ?? 0, pieces: maps.pi?.[p.slug] ?? 0 }));
  const scroll = ["/", "/collection", "/story", "/order"].map((path) => ({ path, views: maps.pg?.[path] ?? 0, d: [25, 50, 75, 100].map((x) => maps.sc?.[`${path}:${x}`] ?? 0) })).filter((x) => x.views > 0);
  const speed = ["Mobile", "Desktop", "Tablet"].map((device) => { const n = maps.lpn?.[device] ?? 0; return { device, n, avg: n ? (maps.lps?.[device] ?? 0) / n : 0, good: maps.lp?.[`${device}:good`] ?? 0, ok: maps.lp?.[`${device}:ok`] ?? 0, poor: maps.lp?.[`${device}:poor`] ?? 0 }; }).filter((x) => x.n > 0);
  return { today, tz: TIMEZONE, group, range: { from, to, days: n }, prev: { from: prevFrom, to: prevTo }, snapshots: { today: snap[0], lifetime: snap[1] }, lifetime, first,
    totals: T, prevTotals: P, series, clicks: ck.slice(0, 60), zones: top(zones, 20), pages: top(maps.pg, 20), entries: top(maps.ent, 10), flavors,
    funnel: [{ key: "sessions", count: T.sessions }, ...["collection", "product", "order", "add", "checkout", "paid"].map((key, k) => ({ key, count: fn[k] }))],
    devices: top(maps.dv, 5), os: top(maps.os, 8), browsers: top(maps.br, 8), sources: top(maps.src, 10), countries: top(maps.cty, 10), cities: top(maps.city, 10), campaigns: top(maps.cmp, 10), exits: top(maps.ex, 8), scroll, speed, hours, heat, storage: storageInfo() };
}

export async function getLive(): Promise<Live> {
  const now = Date.now(), cut = now - LIVE_WINDOW_MS, day = dayKey(now);
  const [active, stale] = (await run([["ZRANGEBYSCORE", "live", cut, "+inf"], ["ZRANGEBYSCORE", "live", "-inf", "(" + cut]])) as string[][];
  const c: Cmd[] = [["LRANGE", "feed", 0, 24], ["PFCOUNT", `u:${day}`], ["HMGET", `d:${day}`, "pv", "clk", "po"]];
  if (active.length) c.push(["HMGET", "livemeta", ...active]);
  if (stale.length) c.push(["ZREM", "live", ...stale], ["HDEL", "livemeta", ...stale]);
  const r = await run(c); const meta = (active.length ? r[3] : []) as (string | null)[];
  const parse = <T,>(s: string | null): T | null => { try { return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
  const visitors = meta.map((m) => parse<LiveVisitor>(m)).filter((x): x is LiveVisitor => !!x).sort((a, b) => a.ss - b.ss);
  const feed = (r[0] as string[]).map((s) => parse<FeedItem>(s)).filter((x): x is FeedItem => !!x);
  const t = r[2] as (string | null)[];
  return { now, count: active.length, visitors, feed, today: { visitors: num(r[1]), pageviews: num(t[0]), clicks: num(t[1]), orders: num(t[2]) } };
}
