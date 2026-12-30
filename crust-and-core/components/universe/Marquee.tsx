import { products } from "@/data/products";
import { Sparkle } from "./Art";
/** Two slow rows of giant flavor names. Purely decorative, so hidden from screen readers. */
export default function Marquee() {
  const row = (rev: boolean, speed: string) => { const items = [...products, ...products].map((p, i) => <span key={i} className="flex items-center"><span className={`font-display text-[clamp(70px,12vw,190px)] uppercase leading-[1.05] ${(i + (rev ? 1 : 0)) % 2 ? "outline-text text-ink" : ""}`} style={(i + (rev ? 1 : 0)) % 2 ? undefined : { color: p.accent }}>{p.word}</span><Sparkle className="mx-[2vw] h-[clamp(28px,4vw,60px)] w-[clamp(28px,4vw,60px)] flex-none text-acc" /></span>);
    return <div className="marquee overflow-hidden"><div className="marquee-track flex" style={{ ["--speed" as string]: speed, animationDirection: rev ? "reverse" : "normal" }}><div className="flex">{items}</div><div className="flex">{items}</div></div></div>; };
  return <div aria-hidden className="select-none overflow-hidden bg-bg py-8 md:py-14">{row(false, "55s")}{row(true, "65s")}</div>;
}
