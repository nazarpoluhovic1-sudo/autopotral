import type { Metadata } from "next";
import { listVideos } from "@/lib/data";
import { VideoCard } from "@/components/cards";
import { PageHero, Pagination } from "@/components/ui";
import { first, nf } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Відеоогляди", description: "Відеоогляди, презентації та тест-драйви автомобілів.", alternates: { canonical: "/videos.html" } };

export default async function Videos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  const res = await listVideos(page, 12);
  return (
    <>
      <PageHero eyebrow="Дивитися" title="Відеоогляди" sub={`${nf(8148)} роликів: презентації автомобілів, тест-драйви, автоподорожі й поради.`} crumbs={[{ label: "Відеоогляди" }]} />
      <section className="wrap py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{res.rows.map((v) => (<VideoCard key={v.slug} v={v} />))}</div>
        <Pagination page={page} pages={res.pages} base="/videos.html" />
      </section>
    </>
  );
}
