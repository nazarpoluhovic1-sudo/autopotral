import type { Metadata } from "next";
import { PostList } from "@/components/post-pages";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Статті та тест-драйви", description: "Найкращі статті, огляди та поради автомобільної тематики на АвтоПорталі.", alternates: { canonical: "/articles/" } };

export default async function Page({ params, searchParams }: { params: Promise<{ cat: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { cat } = await params;
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  return (
    <PostList kinds={["article", "pub"]} title="Статті та тест-драйви" sub="Найкращі статті, огляди та поради автомобільної тематики на АвтоПорталі." base="/articles/" catSlug={cat} page={page} crumbs={[{ href: "/articles/", label: "Статті" }, { label: "Розділ" }]} tabs={true} tabBase="/articles/" />
  );
}
