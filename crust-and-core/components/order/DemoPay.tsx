"use client";
import { useEffect, useState } from "react";
/** TEST MODE stand-in for the payment gateway. Only reachable when Paymob isn't configured and the site isn't in production. */
export default function DemoPay({ id }: { id: string }) {
  const [a, setA] = useState<{ amount: number; pieces: number; status: string } | null>(null); const [busy, setBusy] = useState(false); const [blocked, setBlocked] = useState(false);
  useEffect(() => { fetch(`/api/checkout/status?id=${id}`).then((r) => r.json()).then(setA).catch(() => {}); }, [id]);
  async function go(ok: boolean) { setBusy(true); const r = await fetch("/api/checkout/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ok }) }); if (r.status === 403) { setBlocked(true); setBusy(false); return; } location.href = `/order/complete/${id}`; }
  return (<section className="wrap pb-24 pt-32"><div className="mx-auto max-w-md rounded-3xl bg-ink/[.06] p-8 text-center"><p className="inline-block rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-[#1b0d09]">TEST MODE</p>
    <h1 className="mt-5 text-4xl">Fake payment page</h1><p className="mt-3 text-mute">No real money is taken. This page only exists while the payment gateway isn&apos;t connected.</p>
    {a && <p className="my-6 font-serif text-4xl">EGP {a.amount}</p>}
    {a && ["paid", "shipped", "delivered"].includes(a.status) ? <div><p className="mb-5 rounded-2xl bg-ink/10 p-4 text-sm">This test order is <b>already paid</b>, so it can&apos;t fail any more. To test a failed payment, start a new order.</p><a href="/order" className="btn justify-center">Start a new test order</a></div> :
    blocked ? <p className="text-[#f4a3a3]">Test payments are disabled.</p> : <div className="grid gap-3"><button className="btn justify-center" disabled={busy} onClick={() => go(true)}>Simulate successful payment</button><button className="min-h-[48px] rounded-full ring-1 ring-ink/40 hover:bg-ink/10" disabled={busy} onClick={() => go(false)}>Simulate failed payment</button></div>}</div></section>);
}
