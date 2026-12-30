import { randomBytes } from "node:crypto";
import { products } from "@/data/products";
import { notifyOrder } from "../notify";
import { run, type Cmd } from "./redis";
import { dayKey } from "./time";
import type { Config, Order, OrderStatus } from "./types";

/* ---------- prices (public: shown on the site and charged at checkout) ---------- */
export async function getPrices(): Promise<Record<string, number>> {
  const r = (await run([["HMGET", "cfg", ...products.map((p) => `price:${p.slug}`)]]))[0] as (string | null)[];
  return Object.fromEntries(products.map((p, i) => [p.slug, Number(r[i]) || 0]));
}
export const getConfig = async (): Promise<Config> => ({ prices: await getPrices() });
export async function setConfig(prices: unknown) {
  const cmds: Cmd[] = [];
  if (prices && typeof prices === "object") for (const p of products) { const v = Number((prices as Record<string, unknown>)[p.slug]); if (isFinite(v) && v >= 0 && v <= 100000) cmds.push(["HSET", "cfg", `price:${p.slug}`, String(Math.round(v * 100) / 100)]); }
  if (cmds.length) await run(cmds);
}

/* ---------- orders ---------- */
const parse = (s: string | null): Order | null => { try { const o = s ? (JSON.parse(s) as Order) : null; return o && o.cu ? o : null; } catch { return null; } }; // records from the old WhatsApp version have no customer and are ignored
export async function getOrder(id: string): Promise<Order | null> {
  if (typeof id !== "string" || !/^[a-f0-9]{16}$/.test(id)) return null; return parse((await run([["HMGET", "orders", id]]))[0][0]);
}
const save = (o: Order) => run([["HSET", "orders", o.id, JSON.stringify(o)]]);

/** Creates an unpaid order. It does not count as an order anywhere until the gateway confirms payment. */
export async function createOrder(o: Omit<Order, "id" | "t" | "day" | "st">): Promise<Order> {
  const now = Date.now(), day = dayKey(now), order: Order = { ...o, id: randomBytes(8).toString("hex"), t: now, day, st: "pending" };
  const c: Cmd[] = [["HSET", "orders", order.id, JSON.stringify(order)], ["ZADD", "ordidx", now, order.id], ["HINCRBY", `d:${day}`, "co", 1]];
  if (order.sid) c.push(["PFADD", `f:checkout:${day}`, order.sid]);
  await run(c); return order;
}

/**
 * Called when the gateway says "paid" (webhook or verified redirect). Safe to call many times: only the first call counts.
 * The amount the gateway collected must match the amount we computed on the server.
 */
export async function markPaid(id: string, tx: { id: string; amountCents: number; gw: "paymob" | "demo" }): Promise<Order | null> {
  const o = await getOrder(id); if (!o) return null;
  if (o.st !== "pending" && o.st !== "failed") return o;
  if (tx.amountCents !== Math.round(o.amount * 100)) { console.error(`[pay] amount mismatch for ${id}: got ${tx.amountCents}, expected ${Math.round(o.amount * 100)}`); return o; }
  const now = Date.now(), day = dayKey(now); o.st = "paid"; o.tx = tx.id; o.paidAt = now; o.gw = tx.gw;
  const c: Cmd[] = [["HSET", "orders", o.id, JSON.stringify(o)], ["HINCRBY", `d:${day}`, "po", 1], ["HINCRBY", `d:${day}`, "pp", o.pieces], ["HINCRBY", `d:${day}`, "rev", tx.amountCents],
    ["LPUSH", "feed", JSON.stringify({ t: now, k: "order", c: o.city, a: String(o.pieces) })], ["LTRIM", "feed", 0, 49]];
  for (const [slug, q] of Object.entries(o.items)) c.push(["HINCRBY", `d:${day}`, `pi:${slug}`, q]);
  if (o.sid) c.push(["PFADD", `f:paid:${day}`, o.sid]);
  await run(c); await notifyOrder(o); return o;
}
export async function markFailed(id: string) { const o = await getOrder(id); if (o && o.st === "pending") { o.st = "failed"; await save(o); } return o; }

/** Orders whose (Cairo) creation day falls inside [from, to], newest first, max 3000. */
export async function getOrders(from: string, to: string): Promise<Order[]> {
  const lo = Date.parse(from + "T00:00:00Z") - 5 * 36e5, hi = Date.parse(to + "T00:00:00Z") + 29 * 36e5;
  const ids = ((await run([["ZRANGEBYSCORE", "ordidx", lo, hi]]))[0] as string[]).slice(-3000); if (!ids.length) return [];
  const rows = (await run([["HMGET", "orders", ...ids]]))[0] as (string | null)[];
  return rows.map(parse).filter((o): o is Order => !!o && dayKey(o.t) >= from && dayKey(o.t) <= to).sort((a, b) => b.t - a.t);
}
/** Owner actions. Money-affecting changes (refunds) are done in the gateway dashboard, so a paid order can't be cancelled here. */
const NEXT: Record<string, OrderStatus[]> = { pending: ["cancelled"], paid: ["shipped"], shipped: ["delivered", "paid"], delivered: ["shipped"], cancelled: ["pending"] };
export async function setStatus(id: string, st: unknown): Promise<Order | null> {
  const o = await getOrder(id); if (!o || !NEXT[o.st]?.includes(st as OrderStatus)) return null;
  o.st = st as OrderStatus; await save(o); return o;
}
