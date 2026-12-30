import Link from "next/link";
import { products } from "@/data/products";
export default function Footer() {
  const h = "mb-4 text-[11px] font-bold uppercase tracking-[.26em] text-acc", a = "block py-1.5 text-mute transition hover:text-ink";
  return (<footer className="relative overflow-hidden bg-[#0d0605] pt-24 md:pt-36">
    <div className="wrap"><p className="extrude font-display text-[clamp(54px,11vw,190px)] uppercase leading-[.92]">Crunch outside.<br />Chaos inside.</p>
      <Link href="/order" data-track="Footer · Order now" className="btn mt-10">Order now →</Link>
      <div className="mt-20 grid gap-10 border-t border-ink/10 py-14 text-sm sm:grid-cols-3">
        <nav aria-label="Flavors"><p className={h}>Flavors</p>{products.map((p) => <Link key={p.slug} href={`/products/${p.slug}`} className={a}>{p.short}</Link>)}</nav>
        <nav aria-label="Explore"><p className={h}>Explore</p>{[["/", "Home"], ["/collection", "Collection"], ["/story", "Our Story"], ["/order", "Order"]].map(([to, l]) => <Link key={to} href={to} className={a}>{l}</Link>)}</nav>
        <div><p className={h}>Crust &amp; Core</p><p className="max-w-[30ch] leading-relaxed text-mute">Our family’s brownie, made in six flavors. A crisp crust on the outside, a core full of character inside.</p></div></div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 py-8 text-sm text-mute"><span>© Crust &amp; Core</span><span className="font-serif italic">Crunchy outside, chaos inside.</span></div></div></footer>);
}
