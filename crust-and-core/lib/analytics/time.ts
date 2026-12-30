import { TIMEZONE } from "@/lib/constants";
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, hour: "2-digit", hourCycle: "h23" });
/** "YYYY-MM-DD" in the owner's time zone. */
export const dayKey = (t: number | Date = Date.now()) => dayFmt.format(t);
export const hourOf = (t: number | Date = Date.now()) => Number(hourFmt.format(t)) % 24;
export const addDays = (key: string, n: number) => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export const weekdayOf = (key: string) => new Date(key + "T00:00:00Z").getUTCDay(); // 0 = Sunday
export const isDayKey = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
export function daysBetween(from: string, to: string) { const out: string[] = []; for (let d = from, i = 0; d <= to && i < 900; d = addDays(d, 1), i++) out.push(d); return out; }
