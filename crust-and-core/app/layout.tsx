import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Crust & Core — Crunchy outside, chaos inside.", template: "%s — Crust & Core" },
  description: "Crust & Core: premium brownies in six distinct flavors.",
  openGraph: { title: "Crust & Core", description: "Crunchy outside, chaos inside.", type: "website", images: ["/images/orig-a.jpg"] },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🍫</text></svg>" },
};
export const viewport: Viewport = { themeColor: "#120807", viewportFit: "cover" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;1,9..144,300&family=Anton&display=swap" /></head><body suppressHydrationWarning>{children}</body></html>;
}
