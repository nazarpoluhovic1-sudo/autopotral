import { StaticPage, staticMeta } from "@/components/static-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => staticMeta("legal", "/legal.html");
export default function Page() {
  return <StaticPage slug="legal" eyebrow="Правила користування"  />;
}
