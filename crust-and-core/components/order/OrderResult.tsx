"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { writeCart } from "@/lib/cart";
import ShippingNotice from "./ShippingNotice";

type S = { status: string; pieces: number; amount: number } | null;
/** The page the customer lands on after paying. It verifies the gateway's signed parameters with our server, then waits briefly for the webhook if needed. */
export default function OrderResult({ id }: { id: string }) {
  const [s, setS] = useState<S>(null); const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    let alive = true; // React dev mode runs this effect twice (mount, cleanup, mount); each run is independent and the first is cancelled, so no "run once" guard here
    (async () => {
      const params = Object.fromEntries(new URLSearchParams(location.search));
      try { const r = await fetch("/api/checkout/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, params }) }); if (r.ok && alive) setS(await r.json()); } catch {}
      for (let i = 0; i < 12 && alive; i++) {
        const cur = await fetch(`/api/checkout/status?id=${id}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        if (cur && alive) { setS(cur); if (cur.status !== "pending") return; }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (alive) setGaveUp(true);
    })();
    return () => { alive = false; };
  }, [id]);
  useEffect(() => { if (s && ["paid", "shipped", "delivered"].includes(s.status)) writeCart({}); }, [s]);
  const paid = !!s && ["paid", "shipped", "delivered"].includes(s.status), failed = s?.status === "failed" || s?.status === "cancelled", ref = id.slice(0, 8).toUpperCase();
  return (<section className="wrap pb-24 pt-32" aria-live="polite"><div className="mx-auto max-w-xl text-center">
    {paid ? <><CheckCircle2 className="mx-auto text-acc" size={56} /><h1 className="mt-6 text-[clamp(36px,5vw,64px)]">Payment received. Thank you!</h1>
      <p className="mt-4 text-lg text-mute">We&apos;re preparing your {s!.pieces} {s!.pieces === 1 ? "piece" : "pieces"}.</p>
      <p className="mt-6 rounded-2xl bg-ink/[.06] p-5">Order <b className="tracking-widest">{ref}</b><br /><span className="text-2xl font-serif">EGP {s!.amount}</span><span className="block text-sm text-mute">paid, excluding shipping</span></p>
      <ShippingNotice className="mt-6 text-start" /></> :
    failed ? <><XCircle className="mx-auto text-[#f4a3a3]" size={56} /><h1 className="mt-6 text-[clamp(32px,4.5vw,56px)]">The payment didn&apos;t go through</h1><p className="mt-4 text-mute">No money was taken for this attempt. You can try again.</p><Link href="/order" className="btn mt-8 inline-flex">Try again</Link></> :
    <><Loader2 className={`mx-auto text-acc ${gaveUp ? "" : "animate-spin"}`} size={48} /><h1 className="mt-6 text-[clamp(32px,4.5vw,56px)]">{gaveUp ? "Still waiting for confirmation" : "Confirming your payment…"}</h1>
      <p className="mt-4 text-mute">{gaveUp ? <>We haven&apos;t received the confirmation yet. <b>If money was deducted, please don&apos;t pay again</b>: it can take a few minutes, and your order number is <b>{ref}</b>.</> : "This usually takes a few seconds. Please don't close this page."}</p></>}
    <Link href="/" className="mt-10 inline-block text-mute underline underline-offset-4 hover:text-ink">Back to home</Link></div></section>);
}
