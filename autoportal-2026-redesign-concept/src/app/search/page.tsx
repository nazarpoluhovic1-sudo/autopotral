import type { Metadata } from "next";
import Link from "next/link";
import { siteSearch, getBrands } from "@/lib/data";
import { ModelCard } from "@/components/cards";
import { Empty, PageHero, SectionHead, getFavSet } from "@/components/ui";
import { first, dateUa, catalogHref } from "@/lib/format";
import { Search } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Пошук по сайту", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = (first((await searchParams).q) ?? "").trim();
  const [res, fav, brands] = await Promise.all([q ? siteSearch(q) : null, getFavSet(), getBrands()]);
  const bmap = new Map(brands.map((b) => [b.slug, b.name]));
  const empty = res && !res.models.rows.length && !res.brands.length && !res.posts.length && !res.glossary.length;
  return (
    <>
      <PageHero eyebrow="Пошук" title={q ? <>Результати: <span className="text-ember">«{q}»</span></> : "Пошук по сайту"} crumbs={[{ label: "Пошук" }]}>
        <form className="flex max-w-xl gap-2"><label className="relative flex-1"><span className="sr-only">Запит</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" /><input name="q" defaultValue={q} placeholder="Марка, модель, стаття, термін…" className="input !h-13 !border-white/10 !bg-white/10 !pl-11 !text-white placeholder:!text-white/40" /></label><button className="btn btn-primary">Знайти</button></form>
      </PageHero>
      <section className="wrap space-y-14 py-10">
        {!q && <Empty title="Введіть запит" text="Шукайте серед моделей, марок, новин, статей і термінів глосарію." />}
        {empty && <Empty title="Нічого не знайдено" text="Перевірте написання або спробуйте коротший запит." action={<Link href="/catalogue/newcars/selection.html" className="btn btn-dark">Відкрити каталог</Link>} />}
        {res && res.brands.length > 0 && (<div><SectionHead title="Марки" /><div className="flex flex-wrap gap-3">{res.brands.map((b) => (<Link key={b.slug} href={`/newcars/${b.slug}.html`} className="card lift flex items-center gap-3 py-2 pl-3 pr-6">{/* eslint-disable-next-line @next/next/no-img-element */}{b.logo && <img src={b.logo} alt="" className="size-9 object-contain" />}<span className="font-extrabold">{b.name}</span></Link>))}</div></div>)}
        {res && res.models.rows.length > 0 && (<div><SectionHead title={`Моделі · ${res.models.total}`} href={catalogHref({ q, status: "all" })} cta="Усі в каталозі" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{res.models.rows.map((m) => (<ModelCard key={m.slug} m={m} brand={bmap.get(m.brandSlug)} fav={fav.has(m.slug)} />))}</div></div>)}
        {res && res.posts.length > 0 && (<div><SectionHead title="Матеріали" /><div className="grid gap-3">{res.posts.map((p) => (<Link key={p.id} href={p.href} className="card lift flex items-center gap-4 p-3 pr-6">{/* eslint-disable-next-line @next/next/no-img-element */}{p.img && <img src={p.img.replace("/lg.webp", "/sm.webp")} alt="" className="h-16 w-24 rounded-2xl object-cover" />}<div><p className="font-extrabold leading-snug">{p.title}</p><p className="text-xs font-semibold text-muted">{p.cat} · {dateUa(p.publishedAt)}</p></div></Link>))}</div></div>)}
        {res && res.glossary.length > 0 && (<div><SectionHead title="Глосарій" /><div className="flex flex-wrap gap-2">{res.glossary.map((g) => (<Link key={g.id} href={`/goodies/glossary/${g.id}.html`} className="chip">{g.term}</Link>))}</div></div>)}
      </section>
    </>
  );
}
