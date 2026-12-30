import type { Ing } from "@/components/universe/Art";
/** tone/fg/accent/word/tagline/floaters drive each flavor's "world" (background colour, giant word, floating ingredients). Edit freely. */
export type Product = { slug: string; name: string; short: string; bg: string; desc: string; parts: string[]; images: [string, string];
  tone: string; fg: "light" | "dark"; accent: string; word: string; tagline: string; floaters: Ing[] };
export type CartItem = { slug: string; qty: number };
