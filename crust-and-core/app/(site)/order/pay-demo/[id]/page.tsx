import type { Metadata } from "next";
import DemoPay from "@/components/order/DemoPay";
export const metadata: Metadata = { title: "Test payment", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <DemoPay id={(await params).id} />; }
