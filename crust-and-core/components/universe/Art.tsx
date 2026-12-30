"use client";
import { useId, type CSSProperties } from "react";
import { motion } from "framer-motion";

export type Ing = "chocolate" | "whitechoc" | "peanut" | "bean" | "biscuit" | "pistachio" | "cookie" | "toffee" | "crumb";

/** Hand-drawn vector ingredients (no photos needed). Every shape is generic: no brand logos. */
export function Ingredient({ kind, className, style }: { kind: Ing; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const grad = (a: string, b: string, k = "g") => <linearGradient id={`${id}${k}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>;
  const f = (k = "g") => `url(#${id}${k})`;
  const body = (() => {
    switch (kind) {
      case "chocolate": case "whitechoc": {
        const w = kind === "whitechoc"; return (<><defs>{grad(w ? "#fbf1da" : "#7d4529", w ? "#dcc79c" : "#3a1b10")}</defs><g transform="rotate(-12 50 50)"><rect x="12" y="22" width="76" height="58" rx="9" fill={f()} />
          {[0, 1].flatMap((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={20 + c * 34} y={30 + r * 25} width="30" height="20" rx="5" fill={w ? "#bba378" : "#2b130b"} opacity=".42" />))}
          <path d="M17 31 Q17 24 25 24 H70" stroke={w ? "#fff" : "#c08a63"} strokeWidth="2.6" fill="none" opacity=".65" strokeLinecap="round" /></g></>); }
      case "peanut": return (<><defs>{grad("#e2b06c", "#b27434")}</defs><g transform="rotate(-24 50 50)"><ellipse cx="33" cy="50" rx="22" ry="19" fill={f()} /><ellipse cx="68" cy="50" rx="21" ry="17" fill={f()} /><ellipse cx="51" cy="50" rx="15" ry="11" fill={f()} />
          {[[24, 44], [34, 58], [40, 42], [62, 44], [72, 56], [78, 46], [56, 54]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.7" fill="#7b4a1e" opacity=".55" />)}<path d="M20 40 Q30 33 42 38" stroke="#fff" strokeWidth="2.6" opacity=".35" fill="none" strokeLinecap="round" /></g></>);
      case "bean": return (<><defs>{grad("#7a4524", "#2a140a")}</defs><g transform="rotate(35 50 50)"><ellipse cx="50" cy="50" rx="27" ry="38" fill={f()} /><path d="M50 13 C39 34 61 66 50 87" stroke="#170a04" strokeWidth="5.5" fill="none" strokeLinecap="round" /><ellipse cx="38" cy="34" rx="5.5" ry="13" fill="#fff" opacity=".14" /></g></>);
      case "biscuit": return (<><defs>{grad("#dba25a", "#b27632")}</defs><g transform="rotate(14 50 50)"><rect x="10" y="26" width="80" height="48" rx="10" fill={f()} stroke="#a2652a" strokeWidth="2" /><rect x="17" y="33" width="66" height="34" rx="6" fill="none" stroke="#f0c98a" strokeWidth="1.6" opacity=".8" />
          <path d="M22 50 q6 -9 12 0 t12 0 t12 0 t12 0" stroke="#8d5321" strokeWidth="2.6" fill="none" opacity=".65" strokeLinecap="round" />{[[20, 37], [80, 37], [20, 63], [80, 63]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#8d5321" opacity=".6" />)}</g></>);
      case "pistachio": return (<><defs>{grad("#b4d44f", "#5a7d1a", "k")}</defs><g transform="rotate(-30 50 50)"><ellipse cx="50" cy="50" rx="24" ry="36" fill="#ead8aa" stroke="#c4ad76" strokeWidth="2" /><path d="M50 21 C34 34 34 68 50 80 C66 68 66 34 50 21Z" fill={f("k")} /><path d="M42 36 C38 46 38 56 43 66" stroke="#fff" strokeWidth="3" opacity=".3" fill="none" strokeLinecap="round" /><path d="M50 14 V86" stroke="#a88f55" strokeWidth="2.4" opacity=".55" /></g></>);
      case "cookie": return (<><defs>{grad("#2b1e19", "#0f0a08")}</defs><circle cx="50" cy="50" r="38" fill={f()} /><circle cx="50" cy="50" r="31" fill="none" stroke="#4a3a32" strokeWidth="2.2" />
          {Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; const r = (n: number) => Math.round(n * 100) / 100; return <line key={i} x1={r(50 + Math.cos(a) * 14)} y1={r(50 + Math.sin(a) * 14)} x2={r(50 + Math.cos(a) * 25)} y2={r(50 + Math.sin(a) * 25)} stroke="#43332b" strokeWidth="2.4" strokeLinecap="round" />; })}<circle cx="50" cy="50" r="8" fill="#3a2a23" /><path d="M20 38 A34 34 0 0 1 44 17" stroke="#fff" strokeWidth="2.6" opacity=".22" fill="none" strokeLinecap="round" /></>);
      case "toffee": return (<><defs>{grad("#f6bf55", "#c4741a")}</defs><g transform="rotate(10 50 50)"><rect x="17" y="19" width="64" height="64" rx="15" fill={f()} /><rect x="17" y="19" width="64" height="64" rx="15" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2" /><path d="M27 37 Q27 28 37 28 H54" stroke="#fff" strokeWidth="5.5" opacity=".6" strokeLinecap="round" fill="none" /><circle cx="68" cy="69" r="3.2" fill="#fff" opacity=".28" /></g></>);
      default: return (<><defs>{grad("#80482c", "#3c1c10")}</defs><path d="M17 44 L33 21 L62 19 L83 36 L81 65 L58 83 L29 79 L15 62Z" fill={f()} strokeLinejoin="round" stroke="#2f160c" strokeWidth="1.5" />{[[40, 44, 5], [62, 40, 4], [52, 63, 5.5], [30, 62, 3.4], [70, 60, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#1f0d06" opacity=".8" />)}<path d="M24 40 L36 26 L54 25" stroke="#c9946e" strokeWidth="2.4" opacity=".5" fill="none" strokeLinecap="round" /></>);
    }
  })();
  return <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden focusable="false">{body}</svg>;
}

export const Sparkle = ({ className }: { className?: string }) => <svg viewBox="0 0 100 100" className={className} aria-hidden><path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" fill="currentColor" /></svg>;

const SLOTS = [
  { x: 25, y: 12, s: 104, r: -18, z: 1.3, b: 0, hide: false, front: false }, { x: 81, y: 9, s: 98, r: 24, z: 0.8, b: 0, hide: false, front: false }, { x: 90, y: 57, s: 150, r: 40, z: 1.9, b: 3, hide: true, front: true },
  { x: -1, y: 66, s: 168, r: -30, z: 2, b: 3.5, hide: true, front: true }, { x: 16, y: 79, s: 84, r: 12, z: 0.9, b: 0, hide: false, front: false }, { x: 80, y: 82, s: 82, r: -12, z: 1, b: 0, hide: true, front: false },
  { x: 47, y: 9, s: 62, r: 30, z: 0.6, b: 1, hide: true, front: false }, { x: 66, y: 68, s: 96, r: 52, z: 1.5, b: 0, hide: true, front: true },
];
/** Ingredients drifting around the product. They follow the pointer a little (--mx/--my are set by the parent) and bob on their own. */
export function Floaters({ kinds, count = 8, scale = 1, layer = "all" }: { kinds: Ing[]; count?: number; scale?: number; layer?: "all" | "back" | "front" }) {
  return <>{SLOTS.map((s, i) => ({ s, i })).filter(({ s }) => layer === "all" || (layer === "front") === s.front).slice(0, count).map(({ s, i }) => (
    <motion.div key={i} aria-hidden className={`pointer-events-none absolute ${s.hide ? "hidden md:block" : ""}`} style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `translate3d(calc(var(--mx,0) * ${s.z} * 1px), calc(var(--my,0) * ${s.z} * 1px), 0)` }}
      initial={{ opacity: 0, scale: 0.5, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}>
      <div className="floater" style={{ width: s.s * scale, height: s.s * scale, filter: s.b ? `blur(${s.b}px)` : undefined, ["--r" as string]: `${s.r}deg`, ["--d" as string]: `${6 + (i % 4)}s`, ["--dl" as string]: `${-i * 1.3}s` }}><Ingredient kind={kinds[i % kinds.length]} className="h-full w-full drop-shadow-[0_14px_16px_rgba(0,0,0,.35)]" /></div>
    </motion.div>))}</>;
}
