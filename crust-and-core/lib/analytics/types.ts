export type Row = { name: string; count: number };
export type Totals = { visitors: number; newVisitors: number; sessions: number; pageviews: number; engaged: number; durSec: number; clicks: number; orders: number; pieces: number; revenue: number; checkouts: number };
export type Bucket = { key: string; from: string; to: string; visitors: number; sessions: number; pageviews: number; clicks: number; orders: number; pieces: number; revenue: number };
export type Customer = { name: string; phone: string; email: string; gov: string; area: string; address: string; note?: string };
/** pending = checkout opened, not paid yet. Only paid / shipped / delivered orders count as real orders and revenue. */
export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "failed" | "cancelled";
export type Order = { id: string; t: number; day: string; items: Record<string, number>; pieces: number; amount: number; st: OrderStatus; cu: Customer; src: string; cmp?: string; dv: string; city: string; sid?: string; tx?: string; paidAt?: number; gw?: "paymob" | "demo" };
export type Config = { prices: Record<string, number> };
export type Group = "day" | "week" | "month" | "all";
export type Stats = {
  today: string; tz: string; group: Group;
  range: { from: string; to: string; days: number }; prev: { from: string; to: string };
  snapshots: { today: number; lifetime: number }; lifetime: boolean; first: string;
  totals: Totals; prevTotals: Totals & { visitors: number };
  series: Bucket[];
  clicks: { id: string; zone: string; label: string; count: number }[]; zones: Row[];
  pages: Row[]; entries: Row[];
  flavors: { slug: string; name: string; views: number; adds: number; pieces: number }[];
  funnel: { key: string; count: number }[];
  devices: Row[]; os: Row[]; browsers: Row[]; sources: Row[]; countries: Row[]; cities: Row[]; campaigns: Row[];
  exits: Row[]; scroll: { path: string; views: number; d: number[] }[]; speed: { device: string; n: number; avg: number; good: number; ok: number; poor: number }[];
  hours: number[]; heat: number[][];
  storage: { mode: "upstash" | "file" | "memory"; persistent: boolean };
};
export type LiveVisitor = { p: string; d: string; c: string; ss: number };
export type FeedItem = { t: number; k: "visit" | "click" | "order"; c: string; a: string };
export type Live = { now: number; count: number; visitors: LiveVisitor[]; feed: FeedItem[]; today: { visitors: number; pageviews: number; clicks: number; orders: number } };
/** A visitor counts as "live" if we heard from them in this window. The tracker pings every 15s while the tab is visible. */
export const LIVE_WINDOW_MS = 45_000;
