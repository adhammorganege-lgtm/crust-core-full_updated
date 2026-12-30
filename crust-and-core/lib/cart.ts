"use client";
import { useMemo, useSyncExternalStore } from "react";
import { products } from "@/data/products";
/** The customer's box (cart). Lives in sessionStorage so it survives navigation and a failed payment, and every component sees changes instantly. */
export type Cart = Record<string, number>;
const KEY = "cc_cart", EVT = "cc-cart";
const clean = (c: unknown): Cart => { const o: Cart = {}; if (c && typeof c === "object") for (const [k, v] of Object.entries(c as Record<string, unknown>)) if (products.some((p) => p.slug === k) && Number(v) >= 1) o[k] = Math.min(20, Math.floor(Number(v))); return o; };
const raw = () => { try { return sessionStorage.getItem(KEY) ?? "{}"; } catch { return "{}"; } };
export const readCart = (): Cart => { try { return clean(JSON.parse(raw())); } catch { return {}; } };
export function writeCart(c: Cart) { try { sessionStorage.setItem(KEY, JSON.stringify(clean(c))); } catch {} window.dispatchEvent(new Event(EVT)); }
export function addToCart(slug: string, qty = 1) { const c = readCart(); c[slug] = Math.min(20, (c[slug] ?? 0) + qty); writeCart(c); }
export function setQty(slug: string, qty: number) { const c = readCart(); if (qty <= 0) delete c[slug]; else c[slug] = Math.min(20, qty); writeCart(c); }
export function useCart(): Cart {
  const snap = useSyncExternalStore((cb) => { window.addEventListener(EVT, cb); window.addEventListener("storage", cb); return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); }; }, raw, () => "{}");
  return useMemo(() => { try { return clean(JSON.parse(snap)); } catch { return {}; } }, [snap]);
}
export const cartPieces = (c: Cart) => Object.values(c).reduce((a, b) => a + b, 0);
