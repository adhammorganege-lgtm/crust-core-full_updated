import { products } from "@/data/products";
import { run, type Cmd } from "./redis";
import { dayKey, hourOf } from "./time";
import { classifySource, parseUA } from "./ua";

export type Ctx = { ua: string; country?: string; city?: string; host?: string };
const KNOWN = new Set(["/", "/collection", "/story", "/order"]);
const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const ident = (s: unknown) => (typeof s === "string" && /^[a-z0-9-]{8,48}$/i.test(s) ? s : "");
export function normPath(p: unknown) {
  let s = String(p ?? "/").split("?")[0].split("#")[0]; if (s.length > 1) s = s.replace(/\/+$/, "");
  if (KNOWN.has(s)) return s; const m = s.match(/^\/products\/([a-z0-9-]+)$/);
  return m && products.some((x) => x.slug === m[1]) ? s : "/other";
}
// Best-effort flood guard: max 90 events per visitor per minute.
const hits = new Map<string, [number, number]>();
function limited(id: string, now: number) {
  if (hits.size > 5000) hits.clear();
  const h = hits.get(id); if (!h || now - h[1] > 60_000) { hits.set(id, [1, now]); return false; }
  return ++h[0] > 90;
}

export async function ingest(raw: any, ctx: Ctx) {
  const t = String(raw?.t); const vid = ident(raw?.vid), sid = ident(raw?.sid);
  if (!["pv", "hb", "ck", "eng", "bye", "sc", "pf"].includes(t) || !vid || !sid) return;
  const now = Date.now(); if (limited(vid, now)) return;
  const day = dayKey(now), H = `d:${day}`, path = normPath(raw.p), ua = parseUA(ctx.ua);
  const country = /^[A-Za-z]{2}$/.test(ctx.country ?? "") ? ctx.country!.toUpperCase() : "";
  const city = clean(ctx.city, 40), place = city || country;
  const c: Cmd[] = [];
  const hi = (f: string, n = 1) => c.push(["HINCRBY", H, f, n]);
  const feed = (k: string, a: string) => c.push(["LPUSH", "feed", JSON.stringify({ t: now, k, c: place, a })], ["LTRIM", "feed", 0, 49]);
  const touch = () => c.push(["ZADD", "live", now, vid], ["HSET", "livemeta", vid, JSON.stringify({ p: path, d: ua.device, c: place, ss: Math.min(now, Math.max(now - 6 * 36e5, Number(raw.ss) || now)) })]);

  if (t === "pv") {
    hi("pv"); hi(`pg:${path}`); hi(`hr:${hourOf(now)}`); c.push(["PFADD", `u:${day}`, vid]);
    if (raw.nv) c.push(["PFADD", `n:${day}`, vid]);
    if (path === "/collection") c.push(["PFADD", `f:collection:${day}`, sid]);
    if (path.startsWith("/products/")) c.push(["PFADD", `f:product:${day}`, sid]);
    if (path === "/order") c.push(["PFADD", `f:order:${day}`, sid]);
    if (raw.ns) {
      const src = classifySource(clean(raw.ref, 300), clean(raw.utm, 40), ctx.host ?? "", ua.browser);
      c.push(["HSETNX", "cfg", "first", day]); hi("sess"); hi(`dv:${ua.device}`); hi(`os:${ua.os}`); hi(`br:${ua.browser}`); hi(`src:${src}`); hi(`ent:${path}`);
      if (country) hi(`cty:${country}`); if (city) hi(`city:${city}`); const cmp = clean(raw.cmp, 40); if (cmp) hi(`cmp:${cmp}`);
      feed("visit", src);
    }
    touch();
  } else if (t === "hb") {
    const s = Math.min(30, Math.max(0, Math.round(Number(raw.s) || 0))); if (s) hi("dur", s); touch();
  } else if (t === "ck") {
    const id = clean(raw.id, 80); if (!id) return;
    hi("clk"); hi(`ck:${id}`); if (raw.fn === "add") c.push(["PFADD", `f:add:${day}`, sid]);
    feed("click", id); touch();
  } else if (t === "eng") hi("eng");
  else if (t === "sc") { const d = Number(raw.d); if ([25, 50, 75, 100].includes(d)) hi(`sc:${path}:${d}`); }
  else if (t === "pf") { const ms = Math.round(Number(raw.ms)); if (!(ms > 0 && ms < 60_000)) return; hi(`lpn:${ua.device}`); hi(`lps:${ua.device}`, ms); hi(`lp:${ua.device}:${ms <= 2500 ? "good" : ms <= 4000 ? "ok" : "poor"}`); }
  else if (t === "bye") { c.push(["ZREM", "live", vid], ["HDEL", "livemeta", vid]); if (raw.x) hi(`ex:${path}`); }
  await run(c);
}
