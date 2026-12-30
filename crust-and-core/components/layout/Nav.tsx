"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cartPieces, useCart } from "@/lib/cart";
const links = [["/", "Home"], ["/collection", "Collection"], ["/story", "Our Story"]] as const;
/** A floating glass bar over every page: brand, links, your box (live piece count) and the Order button. */
export default function Nav() {
  const path = usePathname(), [open, setOpen] = useState(false), count = cartPieces(useCart());
  useEffect(() => { setOpen(false); }, [path]);
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h) || (h === "/collection" && path.startsWith("/products")));
  return (<header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6">
    <div className="glass-dark mx-auto flex max-w-[1280px] items-center justify-between rounded-full py-2 pe-2 ps-5 text-[#fbefdc] md:ps-7">
      <Link href="/" className="font-serif text-xl font-semibold" data-track="Logo">Crust <i className="font-light text-acc">&amp;</i> Core</Link>
      <nav aria-label="Main" className="hidden gap-9 text-[12px] font-bold uppercase tracking-[.2em] md:flex">{links.map(([h, l]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className="group relative py-2">{l}<span className={`absolute inset-x-0 bottom-0.5 h-px origin-left bg-acc transition-transform ${on(h) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} /></Link>)}</nav>
      <div className="flex items-center gap-2">
        <Link href="/order" aria-label={`Your box, ${count} ${count === 1 ? "piece" : "pieces"}`} data-track="Bag" className="relative grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><ShoppingBag size={18} />
          {count > 0 && <motion.span key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-acc px-1 text-[11px] font-bold text-[#1b0d09]">{count}</motion.span>}</Link>
        <Link href="/order" data-track="Order now" className="hidden min-h-[44px] items-center rounded-full bg-acc px-6 text-[11px] font-bold uppercase tracking-[.16em] text-[#1b0d09] transition hover:bg-ink sm:inline-flex">Order now</Link>
        <button className="grid h-11 w-11 place-items-center rounded-full bg-white/10 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button></div></div>
    <AnimatePresence>{open && <motion.nav aria-label="Mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 -z-10 flex flex-col items-center justify-center gap-7 bg-bg/95 font-serif text-4xl font-light">
      {[...links, ["/order", "Order"] as const].map(([h, l], i) => <motion.div key={h} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.08 * i }}><Link href={h} className={on(h) ? "text-acc" : ""}>{l}</Link></motion.div>)}</motion.nav>}</AnimatePresence>
  </header>);
}
