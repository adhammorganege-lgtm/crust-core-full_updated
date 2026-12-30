/** Browser-side analytics client. No cookies, no IP stored: a random visitor id lives in localStorage, a visit ("session") ends after 30 min idle. */
type Sess = { id: string; start: number; last: number; pv: number; active: number; eng?: boolean; ref?: string; utm?: string; cmp?: string };
const SESSION_IDLE = 30 * 60_000;
let fresh = false, pendingNs = false, mem: { vid?: string; s?: Sess } = {};
const rid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9-]/gi, "");
const rd = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const wr = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

function visitor() { let v = rd("cc_vid") ?? mem.vid; if (!v) { v = rid(); fresh = true; } mem.vid = v; wr("cc_vid", v); return v; }
function session(touch = true): Sess {
  const now = Date.now(); let s: Sess | null = null; try { s = JSON.parse(rd("cc_s") ?? "null"); } catch {} s ??= mem.s ?? null;
  if (!s || now - s.last > SESSION_IDLE) { s = { id: rid(), start: now, last: now, pv: 0, active: 0 }; pendingNs = true; }
  if (touch) s.last = now; mem.s = s; wr("cc_s", JSON.stringify(s)); return s;
}
const saveSession = (s: Sess) => { mem.s = s; wr("cc_s", JSON.stringify(s)); };

export function send(t: "pv" | "hb" | "ck" | "eng" | "bye" | "sc" | "pf", data: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  try {
    const vid = visitor(), s = session(t !== "bye"); const extra: Record<string, unknown> = {};
    if (t === "pv") {
      if (fresh) { extra.nv = 1; fresh = false; } if (pendingNs) { extra.ns = 1; pendingNs = false; }
      const q = new URLSearchParams(location.search); extra.ref = document.referrer; extra.utm = q.get("utm_source") || q.get("ref") || q.get("src") || ""; extra.cmp = q.get("utm_campaign") || "";
      if (extra.ns) { s.ref = document.referrer; s.utm = String(extra.utm); s.cmp = String(extra.cmp); }
      s.pv++; saveSession(s); if (s.pv >= 2) markEngaged();
    }
    const body = JSON.stringify({ t, vid, sid: s.id, ss: s.start, p: location.pathname, ...extra, ...data });
    if (t === "bye" && navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
    else fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
  } catch {}
}
/** "Engaged" visit = 2+ pages, or a click, or 10+ seconds on the page. Counted once per visit; the opposite is a bounce. */
export function markEngaged() { const s = session(false); if (s.eng) return; s.eng = true; saveSession(s); send("eng"); }
export function addActive(sec: number) { const s = session(false); s.active += sec; saveSession(s); if (s.active >= 10) markEngaged(); }

/** Who the visitor is and where they came from, attached to a checkout so the order can be credited to Instagram / a campaign / etc. */
export function context() { try { const vid = visitor(), s = session(false); return { vid, sid: s.id, ref: s.ref ?? "", utm: s.utm ?? "", cmp: s.cmp ?? "" }; } catch { return {}; } }
