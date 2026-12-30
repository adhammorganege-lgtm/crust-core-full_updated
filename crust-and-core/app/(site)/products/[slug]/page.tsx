import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct } from "@/data/products";
import { ImageReveal } from "@/components/animations/Reveal";
import World from "@/components/universe/World";
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug); if (!p) return {};
  return { title: p.name, description: p.desc, openGraph: { title: p.name, description: p.desc, images: [p.images[0]] } };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug); if (!p) notFound();
  const i = products.indexOf(p); const next = products[(i + 1) % 6], prev = products[(i + 5) % 6];
  return (<div data-zone="Product page" style={{ background: p.tone, color: p.fg === "dark" ? "#2a120a" : "#fbefdc" }}>
    <World p={p} />
    <section className="wrap grid gap-5 py-10 md:grid-cols-2">{[p.images[1], p.images[0]].map((s, k) => <ImageReveal key={k} className="rounded-3xl"><div className="relative aspect-[3/2]"><Image src={s} alt={k ? `${p.name} detail` : `${p.name} close-up`} fill sizes="(max-width:768px) 100vw, 50vw" className={`object-cover ${k ? "origin-bottom-left scale-[1.6]" : ""}`} /></div></ImageReveal>)}</section>
    <nav aria-label="Flavors" className="wrap flex justify-between gap-5 py-16 font-serif text-[clamp(22px,3vw,40px)] font-light"><Link href={`/products/${prev.slug}`} className="opacity-70 hover:opacity-100">← {prev.short}</Link><Link href={`/products/${next.slug}`} className="opacity-70 hover:opacity-100">{next.short} →</Link></nav>
  </div>);
}
