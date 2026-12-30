import type { Product } from "@/types";
// Add or edit flavors here. Images live in /public/images.
export const products: Product[] = [
  { slug: "original", name: "Original Brownie", short: "Original", bg: "#4a1d0c", images: ["/images/orig-a.jpg", "/images/orig-b.jpg"],
    desc: "A rich chocolate brownie with chocolate pieces and peanuts, under a glossy signature top.", parts: ["Chocolate pieces", "Peanuts", "Glossy top"], tone: "#6b2f17", fg: "light", accent: "#ffb27a", word: "ORIGINAL", tagline: "Dad’s signature.", floaters: ["chocolate","peanut","crumb","chocolate","peanut","crumb","peanut"] },
  { slug: "coffee", name: "Coffee Brownie", short: "Coffee", bg: "#5a2410", images: ["/images/cof-a.jpg", "/images/cof-b.jpg"],
    desc: "Coffee goes into the recipe itself, then a final dusting of coffee powder and a touch of chocolate.", parts: ["Coffee inside the recipe", "Coffee dust topping", "Touches of chocolate"], tone: "#803918", fg: "light", accent: "#ffc58a", word: "COFFEE", tagline: "Coffee, all the way in.", floaters: ["bean","bean","chocolate","bean","crumb","bean","chocolate"] },
  { slug: "lotus", name: "Lotus Brownie", short: "Lotus", bg: "#8a4310", images: ["/images/lot-a.jpg", "/images/lot-b.jpg"],
    desc: "A brownie whose base recipe is built around the Lotus flavor, finished with spread, biscuit pieces and sauce.", parts: ["Lotus-based recipe", "Lotus spread", "Biscuit pieces", "Lotus sauce"], tone: "#a44f12", fg: "light", accent: "#ffe0a3", word: "LOTUS", tagline: "Built around Lotus.", floaters: ["biscuit","toffee","biscuit","crumb","toffee","biscuit","crumb"] },
  { slug: "pistachio", name: "Pistachio Brownie", short: "Pistachio", bg: "#4c5a12", images: ["/images/pist-a.jpg", "/images/pist-b.jpg"],
    desc: "Made on a natural paste ground from real pistachios, with cocoa butter, pistachio pieces and pistachio cream.", parts: ["Natural pistachio paste", "Cocoa butter", "Pistachio pieces", "Pistachio cream"], tone: "#76711f", fg: "light", accent: "#e2f58f", word: "PISTACHIO", tagline: "Ground from real pistachios.", floaters: ["pistachio","pistachio","pistachio","pistachio","pistachio","pistachio","pistachio"] },
  { slug: "cookies-cream", name: "Cookies & Cream Brownie", short: "Cookies & Cream", bg: "#8a5a3a", images: ["/images/cc-a.jpg", "/images/cc-b.jpg"],
    desc: "Chocolate and white chocolate batters swirled together, with Oreo pieces and white chocolate sauce.", parts: ["Chocolate + white chocolate batter", "Oreo pieces", "White chocolate sauce"], tone: "#dcad86", fg: "dark", accent: "#5a2410", word: "COOKIES", tagline: "Two batters. One swirl.", floaters: ["cookie","whitechoc","cookie","crumb","whitechoc","cookie","cookie"] },
  { slug: "caramel", name: "Caramel Brownie", short: "Caramel", bg: "#a4500f", images: ["/images/car-a.jpg", "/images/car-b.jpg"],
    desc: "A caramel-based brownie with no chocolate, layered with caramelized biscuit, caramel sauce and toffee pieces.", parts: ["Caramel base, no chocolate", "Caramelized biscuit pieces", "Caramel sauce", "Toffee pieces"], tone: "#b44b0a", fg: "light", accent: "#ffd27a", word: "CARAMEL", tagline: "All caramel. No chocolate.", floaters: ["toffee","biscuit","toffee","toffee","biscuit","toffee","biscuit"] },
];
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
