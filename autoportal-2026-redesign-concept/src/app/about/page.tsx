import { StaticPage, staticMeta } from "@/components/static-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => staticMeta("about", "/about.html");
export default function Page() {
  return <StaticPage slug="about" eyebrow="Про проєкт"  />;
}
