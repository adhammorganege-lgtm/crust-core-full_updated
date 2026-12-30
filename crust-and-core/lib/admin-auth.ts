/** Owner login: one password (ADMIN_PASSWORD) -> signed, expiring cookie. Uses Web Crypto so it runs in middleware and API routes alike. */
export const COOKIE = "cc_admin";
const enc = new TextEncoder();
const secret = () => (process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "");
export const adminEnabled = () => !!process.env.ADMIN_PASSWORD;
async function hmac(msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret() + "|cc-admin"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function checkPassword(input: string) { return adminEnabled() && same(await hmac("pw:" + input), await hmac("pw:" + process.env.ADMIN_PASSWORD)); }
export async function makeToken(days = 30) { const exp = String(Date.now() + days * 864e5); return `${exp}.${await hmac(exp)}`; }
export async function verifyToken(t?: string | null) {
  if (!t || !secret()) return false; const [exp, sig] = t.split("."); if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, await hmac(exp));
}
