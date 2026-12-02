import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BODY_TYPES, FUELS, POWER_BUCKETS, PRICE_BUCKETS, SORTS, getBrands, searchModels } from "@/lib/data";
import { CatalogShell } from "@/components/catalog-shell";
import { ModelCard } from "@/components/cards";
import { Empty, Pagination, PageHero, getFavSet } from "@/components/ui";
import { cap, first } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Підбір нового автомобіля за параметрами",
  description: "Каталог нових авто: підбір за маркою, типом кузова, ціною, паливом і потужністю. Комплектації, фото, відгуки власників.",
  alternates: { canonical: "/catalogue/newcars/selection.html" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function SelectionPage({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  const g = (k: string) => first(raw[k]);
  const page = Math.max(1, Number(g("page")) || 1);
  const params = { q: g("q"), brand: g("brand"), body: g("body"), fuel: g("fuel"), price: g("price"), power: g("power"), status: g("status"), sort: g("sort") };
  const [brands, res, fav] = await Promise.all([getBrands(), searchModels({ ...params, page, pageSize: 12 }), getFavSet()]);
  const bmap = new Map(brands.map((b) => [b.slug, b.name]));
  const view = g("view") === "list" ? "list" : "grid";
  const brandOpts = brands.filter((b) => b.modelsCount > 0).sort((a, b) => a.name.localeCompare(b.name, "uk")).map((b) => ({ slug: b.slug, name: b.name }));

  return (
    <>
      <PageHero
        eyebrow="Каталог"
        title="Підбір нового авто за параметрами"
        sub="Оберіть фільтри — результат оновиться одразу. Що більше параметрів, то точніша добірка."
        crumbs={[{ href: "/newcars.html", label: "Каталог" }, { label: "Підбір авто" }]}
      />
      <section className="wrap py-10">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <CatalogShell
            brands={brandOpts}
            bodies={BODY_TYPES.map((b) => ({ id: b, label: cap(b) }))}
            fuels={FUELS}
            prices={PRICE_BUCKETS}
            powers={POWER_BUCKETS}
            sorts={SORTS}
            total={res.total}
          >
            {res.rows.length ? (
              <>
                <div className={view === "list" ? "grid gap-4" : "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"}>
                  {res.rows.map((m, i) => (
                    <ModelCard key={m.slug} m={m} brand={bmap.get(m.brandSlug)} fav={fav.has(m.slug)} variant={view} priority={i < 3} />
                  ))}
                </div>
                <Pagination page={res.page} pages={res.pages} base="/catalogue/newcars/selection.html" params={{ ...params, view: view === "list" ? "list" : undefined }} />
              </>
            ) : (
              <Empty title="Нічого не знайдено" text="Спробуйте прибрати частину фільтрів або змінити запит." action={<Link href="/catalogue/newcars/selection.html" className="btn btn-dark">Скинути фільтри</Link>} />
            )}
          </CatalogShell>
        </Suspense>
      </section>
    </>
  );
}
