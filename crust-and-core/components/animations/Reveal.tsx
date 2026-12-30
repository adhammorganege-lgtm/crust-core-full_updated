"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>;
}
/** The observed element is the un-clipped wrapper, so a fully clipped image can never get stuck hidden. */
export function ImageReveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null); const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return <div ref={ref} className={`overflow-hidden ${className}`}><motion.div className="h-full w-full" initial={{ clipPath: "inset(0 0 100% 0)", scale: 1.1 }} animate={seen ? { clipPath: "inset(0 0 0% 0)", scale: 1 } : undefined} transition={{ duration: 1.3, ease: [0.7, 0, 0.2, 1] }}>{children}</motion.div></div>;
}
