import type { Metadata } from "next";
import Link from "next/link";
import MenuCards from "@/components/universe/MenuCards";
export const metadata: Metadata = { title: "The Collection", description: "Six brownies, six different worlds: Original, Coffee, Lotus, Pistachio, Cookies & Cream and Caramel." };
export default function Page() {
  return (<div className="pb-28 pt-32"><section className="wrap"><p className="eyebrow mb-5">The collection</p><h1 className="!font-display !font-normal uppercase !leading-[.82] !tracking-normal text-[clamp(110px,24vw,380px)]">Menu</h1>
    <p className="mt-4 max-w-xl text-lg text-mute">Six brownies, six different worlds. Open one to step inside, or add a few to your box.</p><div className="mt-14"><MenuCards /></div>
    <div className="mt-16 text-center"><Link href="/order" data-track="Collection · Order" className="btn">Go to your box →</Link></div></section></div>);
}
