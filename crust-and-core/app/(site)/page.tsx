import Link from "next/link";
import CrustCore from "@/components/home/CrustCore";
import Showcase from "@/components/universe/Showcase";
import Marquee from "@/components/universe/Marquee";
import MenuCards from "@/components/universe/MenuCards";
import IngredientRail from "@/components/universe/IngredientRail";
import { Reveal } from "@/components/animations/Reveal";
export default function Home() {
  return (<>
    <Showcase /><Marquee />
    <section id="menu" data-zone="Menu" className="wrap py-20 md:py-32"><Reveal><p className="eyebrow mb-5">Six brownies. Six different worlds.</p><h2 className="!font-display !font-normal uppercase !leading-[.85] !tracking-normal text-[clamp(96px,20vw,320px)]">Menu</h2></Reveal><div className="mt-10"><MenuCards /></div></section>
    <CrustCore /><IngredientRail />
    <section data-zone="Story" className="wrap grid items-end gap-12 py-28 md:grid-cols-[1.25fr_1fr] md:py-44">
      <Reveal><h2 className="text-[clamp(38px,5.8vw,92px)]">A crisp crust on the outside. <i className="text-acc">A core full of character inside.</i></h2></Reveal>
      <Reveal delay={0.12}><p className="mb-5 max-w-[46ch] text-lg leading-relaxed text-mute">Crust &amp; Core is not one brownie in different flavors. Every recipe is built on texture, rich ingredients and care for its own details.</p>
        <p className="mb-8 max-w-[46ch] text-lg leading-relaxed text-mute">It started with a jar of my grandfather’s jam. This box is what our family did next.</p><Link href="/story" data-track="Home · Our story" className="btn btn-ghost">Read our story</Link></Reveal></section>
  </>);
}
