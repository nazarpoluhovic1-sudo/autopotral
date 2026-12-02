import { StaticPage, staticMeta } from "@/components/static-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => staticMeta("commercial", "/commercial.html");
export default function Page() {
  return <StaticPage slug="commercial" eyebrow="Реклама" wide />;
}
