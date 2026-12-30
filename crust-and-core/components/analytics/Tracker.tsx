"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { addActive, markEngaged, send } from "@/lib/track";

const PING_MS = 15_000;
const pageName = (p: string) => (p === "/" ? "Home" : p.startsWith("/products") ? "Product" : p.slice(1).replace(/^./, (c) => c.toUpperCase())) + " page";
const text = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();

/** Mounted once in the public layout: page views, a "still here" ping while the tab is visible, and automatic click tracking. */
export default function Tracker() {
  const path = usePathname(); const last = useRef("");
  useEffect(() => { if (last.current === path) return; last.current = path; send("pv"); }, [path]);

  useEffect(() => {
    let t = Date.now();
    const tick = () => { if (document.visibilityState !== "visible") return; const s = Math.min(30, Math.round((Date.now() - t) / 1000)); t = Date.now(); addActive(s); send("hb", { s }); };
    const id = setInterval(tick, PING_MS);
    const vis = () => { t = Date.now(); if (document.visibilityState === "visible") send("hb", { s: 0 }); else send("bye"); };
    const bye = () => send("bye", { x: 1 }); // pagehide = the tab/page is really going away (used for "pages people leave from")
    document.addEventListener("visibilitychange", vis); addEventListener("pagehide", bye);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", vis); removeEventListener("pagehide", bye); };
  }, []);

  // How far down each page people scroll (25/50/75/100%), reported once per page per visit.
  useEffect(() => {
    const done = new Set<number>(); let raf = 0;
    const check = () => { raf = 0; const el = document.documentElement; const pct = ((scrollY + innerHeight) / Math.max(el.scrollHeight, 1)) * 100;
      for (const d of [25, 50, 75, 100]) if (!done.has(d) && pct >= (d === 100 ? 97 : d)) { done.add(d); send("sc", { d }); } };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener("scroll", on, { passive: true }); setTimeout(check, 1500);
    return () => { removeEventListener("scroll", on); if (raf) cancelAnimationFrame(raf); };
  }, [path]);

  // Loading speed (Largest Contentful Paint) of the first page load, sent once.
  useEffect(() => {
    try {
      let lcp = 0, sent = false; const po = new PerformanceObserver((l) => { const e = l.getEntries(); lcp = e[e.length - 1].startTime; }); po.observe({ type: "largest-contentful-paint", buffered: true });
      const report = () => { if (lcp && !sent) { sent = true; send("pf", { ms: Math.round(lcp) }); po.disconnect(); } };
      const id = setTimeout(report, 6000); const hid = () => document.visibilityState === "hidden" && report(); document.addEventListener("visibilitychange", hid);
      return () => { clearTimeout(id); document.removeEventListener("visibilitychange", hid); po.disconnect(); };
    } catch {}
  }, []);

  // Every click on a link/button is recorded as "Section › Label". Add data-zone to a section and data-track / data-fn to an element to control the name.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-track],a,button,[role=tab],summary"); if (!el || el.closest("[data-notrack]")) return;
      const h = el as HTMLElement; const img = el.querySelector("img")?.getAttribute("alt");
      const label = (h.dataset.track || el.getAttribute("aria-label") || text(el) || img || el.getAttribute("href") || "").slice(0, 60); if (!label) return;
      const zone = el.closest("[data-zone]")?.getAttribute("data-zone") ?? (el.closest("header") ? "Navbar" : el.closest("footer") ? "Footer" : pageName(location.pathname));
      markEngaged(); send("ck", { id: `${zone} › ${label}`, fn: h.dataset.fn });
    };
    document.addEventListener("click", onClick, true); return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
