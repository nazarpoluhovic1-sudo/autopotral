import type { Metadata } from "next";
import { PostList } from "@/components/post-pages";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Автоновини", description: "Автомобільні новини України та світу: новини авторинку, новинки автобрендів, українського автопрому та автосвіту.", alternates: { canonical: "/news.html" } };

export default async function Page({ params, searchParams }: { params: Promise<{ cat: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { cat } = await params;
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  return (
    <PostList kinds={["news"]} title="Автоновини" sub="Автомобільні новини України та світу: новини авторинку, новинки автобрендів, українського автопрому та автосвіту." base="/news.html" catSlug={cat} page={page} crumbs={[{ href: "/news.html", label: "Автоновини" }, { label: "Розділ" }]} tabs={true} tabBase="/news/" />
  );
}
