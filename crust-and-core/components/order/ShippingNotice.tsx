import { Truck } from "lucide-react";
import { SHIPPING_NOTE_AR, SHIPPING_NOTE_EN } from "@/lib/constants";
/** The shipping warning, in English and Arabic. Shown by the total, in the form, and on the confirmation. */
export default function ShippingNotice({ className = "" }: { className?: string }) {
  return (<div role="note" className={`flex gap-3 rounded-2xl border border-acc/60 bg-acc/10 p-4 text-sm leading-relaxed ${className}`}><Truck size={20} className="mt-0.5 flex-none text-acc" aria-hidden />
    <div><p className="font-medium">{SHIPPING_NOTE_EN}</p><p dir="rtl" lang="ar" className="mt-1.5 text-ink/80">{SHIPPING_NOTE_AR}</p></div></div>);
}
