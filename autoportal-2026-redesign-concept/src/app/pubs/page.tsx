import type { Metadata } from "next";
import { PostList } from "@/components/post-pages";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Публікації", description: "Партнерські матеріали, рекомендації дилерів і сервісів.", alternates: { canonical: "/pubs/" } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  return (
    <PostList kinds={["pub"]} title="Публікації" sub="Партнерські матеріали, рекомендації дилерів і сервісів." base="/pubs/" page={page} crumbs={[{ label: "Публікації" }]} tabs={false} tabBase="/pubs/" />
  );
}
