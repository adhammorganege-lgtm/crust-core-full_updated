import fs from "node:fs";
import path from "node:path";
/**
 * One tiny interface for all analytics storage: a pipeline of Redis commands.
 *  - UPSTASH_REDIS_REST_URL/TOKEN (or KV_REST_API_URL/TOKEN from the Vercel integration) -> real Redis, persistent, works on Vercel.
 *  - otherwise a built-in mini Redis that saves to .data/analytics.json (fine for `npm run dev` and your own server / VPS).
 */
export type Cmd = (string | number)[];
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
export const storageInfo = (): { mode: "upstash" | "file" | "memory"; persistent: boolean } =>
  url && token ? { mode: "upstash", persistent: true } : process.env.VERCEL ? { mode: "memory", persistent: false } : { mode: "file", persistent: true };

export async function run(cmds: Cmd[]): Promise<any[]> {
  if (!cmds.length) return [];
  if (url && token) {
    const r = await fetch(url.replace(/\/$/, "") + "/pipeline", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds), cache: "no-store" });
    if (!r.ok) throw new Error(`Redis ${r.status}`);
    return (await r.json()).map((x: any) => { if (x.error) throw new Error(x.error); return x.result; });
  }
  const m = mem(); const out = cmds.map((c) => exec(m, c)); if (cmds.some((c) => !/^(HGETALL|HMGET|PFCOUNT|ZRANGEBYSCORE|LRANGE)$/i.test(String(c[0])))) save(); return out;
}

// ---------- mini Redis (only the commands this app uses) ----------
type Mem = { h: Map<string, Map<string, string>>; hll: Map<string, Set<string>>; z: Map<string, Map<string, number>>; l: Map<string, string[]> };
const FILE = process.env.ANALYTICS_FILE ?? (process.env.VERCEL ? "/tmp/cc-analytics.json" : path.join(process.cwd(), ".data", "analytics.json"));
const G = globalThis as unknown as { __ccMem?: Mem; __ccTimer?: NodeJS.Timeout };
function mem(): Mem {
  if (G.__ccMem) return G.__ccMem;
  const m: Mem = { h: new Map(), hll: new Map(), z: new Map(), l: new Map() };
  try {
    const j = JSON.parse(fs.readFileSync(FILE, "utf8"));
    for (const [k, v] of j.h ?? []) m.h.set(k, new Map(v)); for (const [k, v] of j.hll ?? []) m.hll.set(k, new Set(v));
    for (const [k, v] of j.z ?? []) m.z.set(k, new Map(v)); for (const [k, v] of j.l ?? []) m.l.set(k, v);
  } catch {}
  return (G.__ccMem = m);
}
function save() {
  if (G.__ccTimer) return;
  G.__ccTimer = setTimeout(() => {
    G.__ccTimer = undefined; const m = mem();
    const j = { h: [...m.h].map(([k, v]) => [k, [...v]]), hll: [...m.hll].map(([k, v]) => [k, [...v]]), z: [...m.z].map(([k, v]) => [k, [...v]]), l: [...m.l] };
    try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE + ".tmp", JSON.stringify(j)); fs.renameSync(FILE + ".tmp", FILE); } catch {}
  }, 1500);
}
const get = <V,>(map: Map<string, V>, k: string, make: () => V) => { let v = map.get(k); if (!v) map.set(k, (v = make())); return v; };
const bound = (b: string | number, dflt: number) => { const s = String(b); if (s === "-inf") return [-Infinity, false] as const; if (s === "+inf") return [Infinity, false] as const; return s.startsWith("(") ? [Number(s.slice(1)), true] as const : [Number(s) || dflt, false] as const; };
function exec(m: Mem, c: Cmd): any {
  const [op, k, ...a] = c; const key = String(k);
  switch (String(op).toUpperCase()) {
    case "HINCRBY": { const h = get(m.h, key, () => new Map()); const v = Number(h.get(String(a[0])) ?? 0) + Number(a[1]); h.set(String(a[0]), String(v)); return v; }
    case "HSET": get(m.h, key, () => new Map()).set(String(a[0]), String(a[1])); return 1;
    case "HSETNX": { const h = get(m.h, key, () => new Map()); if (h.has(String(a[0]))) return 0; h.set(String(a[0]), String(a[1])); return 1; }
    case "HDEL": { const h = m.h.get(key); a.forEach((f) => h?.delete(String(f))); return 1; }
    case "HGETALL": return [...(m.h.get(key) ?? [])].flat();
    case "HMGET": return a.map((f) => m.h.get(key)?.get(String(f)) ?? null);
    case "PFADD": { const s = get(m.hll, key, () => new Set()); a.forEach((x) => s.add(String(x))); return 1; }
    case "PFCOUNT": { const u = new Set<string>(); [key, ...a.map(String)].forEach((x) => m.hll.get(x)?.forEach((e) => u.add(e))); return u.size; }
    case "ZADD": get(m.z, key, () => new Map()).set(String(a[1]), Number(a[0])); return 1;
    case "ZREM": a.forEach((x) => m.z.get(key)?.delete(String(x))); return 1;
    case "ZRANGEBYSCORE": { const [lo, loX] = bound(a[0], -Infinity), [hi, hiX] = bound(a[1], Infinity);
      return [...(m.z.get(key) ?? [])].filter(([, s]) => (loX ? s > lo : s >= lo) && (hiX ? s < hi : s <= hi)).sort((x, y) => x[1] - y[1]).map(([x]) => x); }
    case "LPUSH": get(m.l, key, () => []).unshift(String(a[0])); return 1;
    case "LTRIM": m.l.set(key, (m.l.get(key) ?? []).slice(Number(a[0]), Number(a[1]) + 1)); return "OK";
    case "LRANGE": return (m.l.get(key) ?? []).slice(Number(a[0]), Number(a[1]) + 1);
  }
  throw new Error("Unsupported command " + op);
}
