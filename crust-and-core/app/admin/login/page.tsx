"use client";
import { useState } from "react";
export default function Login() {
  const [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) { location.href = "/admin"; return; }
    setErr(r.status === 503 ? "ADMIN_PASSWORD is not set. Add it to .env.local (or your hosting environment variables) and restart." : (await r.json().catch(() => ({}))).error ?? "Could not sign in"); setBusy(false);
  }
  return (<div className="grid min-h-[100svh] place-items-center px-5"><form onSubmit={submit} className="w-full max-w-sm">
    <p className="font-serif text-3xl font-semibold">Crust <i className="font-light text-acc">&amp;</i> Core</p><p className="mb-8 mt-1 text-mute">Owner dashboard</p>
    <label htmlFor="pw" className="text-sm text-mute">Password</label>
    <input id="pw" type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className="mb-4 mt-2 h-12 w-full rounded-xl bg-ink/10 px-4 text-ink focus:outline-none" />
    {err && <p role="alert" className="mb-4 text-sm text-rose-300">{err}</p>}
    <button className="btn w-full justify-center" disabled={busy || !pw}>{busy ? "Signing in…" : "Sign in"}</button></form></div>);
}
