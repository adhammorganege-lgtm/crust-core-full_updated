import type { MetadataRoute } from "next";
import { products } from "@/data/products";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export default function sitemap(): MetadataRoute.Sitemap {
  return [...["", "/collection", "/story", "/order"], ...products.map((p) => `/products/${p.slug}`)].map((u) => ({ url: base + u }));
}
