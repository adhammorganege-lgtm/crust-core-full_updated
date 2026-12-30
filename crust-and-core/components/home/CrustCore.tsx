"use client";
import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
export default function CrustCore() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, 1], [1, 2.8]); const w1 = useTransform(p, [0, 0.35], [1, 0]); const y1 = useTransform(p, [0, 0.4], [0, -90]);
  const w2 = useTransform(p, [0.4, 0.7], [0, 1]); const y2 = useTransform(p, [0.4, 0.7], [60, 0]);
  const cap = useTransform(p, [0, 0.1], [1, 0]); const capR = useTransform(p, [0.45, 0.62, 0.9, 1], [0, 1, 1, 0]);
  return (<section ref={ref} className="relative h-[320vh]" aria-label="Crust and core">
    <div className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden">
      <motion.div style={{ scale, transformOrigin: "42% 64%" }} className="absolute inset-0"><Image src="/images/orig-b.jpg" alt="Brownie cross-section: crackled crust and a dense core" fill sizes="100vw" className="object-cover" /></motion.div>
      <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,rgba(18,8,7,.85)_100%)]" />
      <motion.h2 style={{ opacity: w1, y: y1 }} className="absolute font-serif text-[clamp(64px,17vw,260px)] drop-shadow-2xl">CRUST</motion.h2>
      <motion.h2 style={{ opacity: w2, y: y2 }} className="absolute font-serif text-[clamp(64px,17vw,260px)] italic text-acc drop-shadow-2xl">CHAOS</motion.h2>
      <motion.div style={{ opacity: cap }} className="absolute bottom-[9vh] left-5 max-w-[380px] md:left-12"><span className="eyebrow">Crust &amp; Core</span><p className="mt-2 text-mute">The crust is the first crack. The core is everything hiding underneath.</p></motion.div>
      <motion.div style={{ opacity: capR }} className="absolute bottom-[9vh] right-5 max-w-[380px] text-right md:right-12"><span className="eyebrow">Crust &amp; Core</span><p className="mt-2 text-mute">The core is the rich heart: pieces, texture and details that give every flavor its own personality.</p></motion.div>
    </div></section>);
}
