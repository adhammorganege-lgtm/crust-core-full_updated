"use client";
import { useEffect, useState } from "react";
export type Prices = { prices: Record<string, number>; mode: "paymob" | "demo" | "off" };
let cache: { at: number; p: Promise<Prices> } | null = null;
/** Public prices set by the owner in the dashboard. Shared between components and refreshed at most once a minute. */
export function usePrices(): Prices | null {
  const [v, setV] = useState<Prices | null>(null);
  useEffect(() => {
    if (!cache || Date.now() - cache.at > 60_000) cache = { at: Date.now(), p: fetch("/api/prices", { cache: "no-store" }).then((r) => r.json()).then((j) => ({ prices: j.prices ?? {}, mode: j.mode ?? "off" } as Prices)).catch(() => ({ prices: {}, mode: "off" } as Prices)) };
    let alive = true; cache.p.then((x) => alive && setV(x)); return () => { alive = false; };
  }, []);
  return v;
}
export const money = (n: number) => `EGP ${Number.isInteger(n) ? n : n.toFixed(2)}`;
