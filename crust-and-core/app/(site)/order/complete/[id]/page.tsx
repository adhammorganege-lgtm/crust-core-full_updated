import type { Metadata } from "next";
import OrderResult from "@/components/order/OrderResult";
export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Complete({ params }: { params: Promise<{ id: string }> }) { return <OrderResult id={(await params).id} />; }
