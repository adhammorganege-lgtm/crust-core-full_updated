import type { Metadata } from "next";
import OrderBuilder from "@/components/order/OrderBuilder";
export const metadata: Metadata = { title: "Order", description: "Choose your flavors, enter your delivery details and pay securely online." };
export default async function Order({ searchParams }: { searchParams: Promise<{ flavor?: string }> }) {
  const { flavor } = await searchParams;
  return (<section className="wrap pb-24 pt-32"><p className="eyebrow">Order</p><h1 className="mb-10 mt-3 text-[clamp(40px,6vw,88px)]">Pick your chaos.</h1><OrderBuilder initial={flavor} /></section>);
}
