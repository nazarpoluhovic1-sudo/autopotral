import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, listReviews } from "@/lib/data";
import { ReviewCard } from "@/components/cards";
import { Empty, PageHero, Pagination } from "@/components/ui";
import { first, nf } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Відгуки власників авто", description: "Досвід реальних власників: оцінки, плюси й мінуси моделей з каталогу.", alternates: { canonical: "/catalogue/comments.html" } };

export default async function Comments({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  const [res, brands] = await Promise.all([listReviews({ page, pageSize: 10 }), getBrands()]);
  const top = brands.filter((b) => b.modelsCount > 0).slice(0, 14);
  return (
    <>
      <PageHero eyebrow="Досвід" title="Відгуки власників" sub={`${nf(res.total)} відгуків з оцінками, плюсами й мінусами. Оберіть модель у каталозі, щоб залишити власний відгук.`} crumbs={[{ href: "/newcars.html", label: "Каталог" }, { label: "Відгуки" }]}>
        <div className="flex flex-wrap gap-2">{top.map((b) => (<Link key={b.slug} href={`/catalogue/newcars/selection.html?brand=${b.slug}&status=all`} className="chip !border-white/15 !bg-white/10 !text-white hover:!bg-ember">{b.name}</Link>))}</div>
      </PageHero>
      <section className="wrap py-10">
        {res.rows.length ? (
          <div className="mx-auto grid max-w-4xl gap-5">{res.rows.map(({ r, modelTitle, modelPhoto }) => (<ReviewCard key={r.id} r={r} car={modelTitle} carHref={`/newcars/${r.modelSlug}/comments.html`} photo={modelPhoto} />))}</div>
        ) : <Empty title="Відгуків поки немає" />}
        <Pagination page={page} pages={res.pages} base="/catalogue/comments.html" />
      </section>
    </>
  );
}
