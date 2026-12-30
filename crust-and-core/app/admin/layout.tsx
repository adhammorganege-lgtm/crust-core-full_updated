import type { Metadata } from "next";
export const metadata: Metadata = { title: "Owner dashboard", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) { return <main className="min-h-[100svh]">{children}</main>; }
