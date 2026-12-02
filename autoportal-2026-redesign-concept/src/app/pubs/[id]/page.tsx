import type { Metadata } from "next";
import { PostView, postMeta } from "@/components/post-pages";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return postMeta(`/pubs/${id}.html`);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <PostView href={`/pubs/${id}.html`} crumbs={[{ href: "/pubs/", label: "Публікації" }, { label: "Матеріал" }]} />;
}
