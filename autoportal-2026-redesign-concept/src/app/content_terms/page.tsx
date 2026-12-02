import { StaticPage, staticMeta } from "@/components/static-page";

export const dynamic = "force-dynamic";
export const generateMetadata = () => staticMeta("content_terms", "/content_terms.html");
export default function Page() {
  return <StaticPage slug="content_terms" eyebrow="Умови використання"  />;
}
