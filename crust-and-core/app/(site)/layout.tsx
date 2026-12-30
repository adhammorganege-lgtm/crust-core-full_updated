import Preloader from "@/components/layout/Preloader";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import Tracker from "@/components/analytics/Tracker";
/** Public site shell. The owner dashboard (/admin) lives outside this group, so it has no nav, preloader or tracking. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Preloader /><Nav /><main>{children}</main><Footer /><Tracker /></>;
}
