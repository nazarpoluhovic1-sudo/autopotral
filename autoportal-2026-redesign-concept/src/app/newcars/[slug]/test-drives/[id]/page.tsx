import type { Metadata } from "next";
import { PostView, postMeta } from "@/components/post-pages";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  return postMeta(`/newcars/${slug}/test-drives/${id}.html`);
}

export default async function Page({ params }: Props) {
  const { slug, id } = await params;
  return <PostView href={`/newcars/${slug}/test-drives/${id}.html`} crumbs={[{ href: "/test-drives.html", label: "Тест-драйви" }, { label: "Огляд" }]} />;
}
