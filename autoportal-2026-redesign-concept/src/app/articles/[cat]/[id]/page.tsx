import type { Metadata } from "next";
import { PostView, postMeta } from "@/components/post-pages";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ cat: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat, id } = await params;
  return postMeta(`/articles/${cat}/${id}.html`);
}

export default async function Page({ params }: Props) {
  const { cat, id } = await params;
  return <PostView href={`/articles/${cat}/${id}.html`} crumbs={[{ href: "/articles/", label: "Статті" }, { label: "Матеріал" }]} />;
}
