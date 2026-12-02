import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, Eye, Calendar } from "@/components/icons";
import { PostCard } from "@/components/cards";
import { Breadcrumbs, Empty, PageHero, Pagination, Prose, SectionHead, Tabs } from "@/components/ui";
import { ShareButton } from "@/components/share-button";
import { getPost, listPosts, postCats, relatedPosts, getModel, type PostKind } from "@/lib/data";
import { dateUa, nf } from "@/lib/format";

export async function PostList({
  kinds,
  title,
  sub,
  base,
  catSlug,
  page,
  crumbs,
  tabs = false,
  tabBase,
}: {
  kinds: PostKind[];
  title: string;
  sub?: string;
  base: string;
  catSlug?: string;
  page: number;
  crumbs: { href?: string; label: string }[];
  tabs?: boolean;
  tabBase?: string;
}) {
  const first = page === 1 && !catSlug;
  const res = await listPosts({ kinds, catSlug, page, pageSize: first ? 13 : 12 });
  const cats = tabs ? await postCats(kinds) : [];
  const [lead, ...rest] = first ? res.rows : [undefined, ...res.rows];
  const cur = cats.find((c) => c.slug === catSlug);
  return (
    <>
      <PageHero eyebrow="Редакція" title={cur ? cur.name : title} sub={sub} crumbs={[...crumbs]} />
      <section className="wrap py-10">
        {tabs && cats.length > 0 && (
          <div className="mb-8">
            <Tabs items={[{ href: tabBase ?? base, label: "Усі", on: !catSlug }, ...cats.map((c) => ({ href: `${tabBase}${c.slug}/`, label: c.name, count: c.c, on: c.slug === catSlug }))]} />
          </div>
        )}
        {res.rows.length === 0 ? (
          <Empty title="Матеріалів поки немає" text="Завітайте пізніше — редакція працює щодня." />
        ) : (
          <>
            {lead && <div className="mb-6"><PostCard p={lead} variant="feature" /></div>}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.filter(Boolean).map((p) => (<PostCard key={p!.id} p={p!} />))}</div>
            <Pagination page={res.page} pages={res.pages} base={catSlug ? `${tabBase ?? base}${catSlug}/` : base} />
          </>
        )}
      </section>
    </>
  );
}

export async function PostView({ href, crumbs }: { href: string; crumbs: { href?: string; label: string }[] }) {
  const p = await getPost(href);
  if (!p) notFound();
  const [rel, model] = await Promise.all([relatedPosts(p, 3), p.modelSlug ? getModel(p.modelSlug) : Promise.resolve(null)]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: p.title,
    datePublished: p.publishedAt,
    image: p.img ? [p.img] : undefined,
    author: p.author ? { "@type": "Person", name: p.author } : undefined,
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="noise relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 size-96 rounded-full bg-ember/25 blur-[110px]" />
        <div className="wrap relative pb-10 pt-8">
          <Breadcrumbs items={crumbs} dark />
          <div className="mx-auto mt-8 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-white/60">
              <span className="badge badge-ember">{p.cat || "Тест-драйв"}</span>
              <span className="flex items-center gap-1.5"><Calendar size={14} /> {dateUa(p.publishedAt)}</span>
              {p.readTime && <span className="flex items-center gap-1.5"><Clock size={14} /> {p.readTime} читання</span>}
              <span className="flex items-center gap-1.5"><Eye size={14} /> {nf(p.views)}</span>
            </div>
            <h1 className="display fade-up mt-5 text-[clamp(1.8rem,4.2vw,3.2rem)]">{p.title}</h1>
            {p.deck && <p className="mt-5 text-lg leading-relaxed text-white/70">{p.deck}</p>}
            {p.author && (
              <div className="mt-7 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.avatar && <img src={p.avatar} alt="" className="size-12 rounded-full object-cover ring-2 ring-white/20" />}
                <div><p className="font-extrabold">{p.author}</p>{p.authorRole && <p className="text-sm text-white/55">{p.authorRole}</p>}</div>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="wrap">
        {p.img && (
          <div className="relative z-10 mx-auto -mt-2 max-w-5xl overflow-hidden rounded-[32px] shadow-lift sm:-mt-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.img} alt={p.title} className="aspect-[16/8] w-full object-cover" fetchPriority="high" />
          </div>
        )}
        <div className="mx-auto mt-10 max-w-3xl">
          <Prose html={p.body || `<p>${p.excerpt}</p>`} />
          {model && (
            <Link href={`/newcars/${model.slug}.html`} className="card lift mt-10 flex items-center gap-4 p-3 pr-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {model.photos[0] && <img src={model.photos[0].replace("/lg.webp", "/md.webp")} alt="" className="h-20 w-28 rounded-2xl object-cover" />}
              <div><p className="eyebrow">Про модель</p><p className="font-extrabold">{model.title}</p><p className="text-sm text-muted">Комплектації, ціни, відгуки →</p></div>
            </Link>
          )}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
            <ShareButton title={p.title} />
            <a href="https://t.me/autoportalu" target="_blank" rel="noopener noreferrer" className="btn btn-dark">Підписатися в Telegram</a>
          </div>
        </div>
        {rel.length > 0 && (
          <div className="mt-16">
            <SectionHead kicker="Читайте також" title="Схожі матеріали" />
            <div className="grid gap-5 md:grid-cols-3">{rel.map((r) => (<PostCard key={r.id} p={r} />))}</div>
          </div>
        )}
      </div>
    </article>
  );
}

export async function postMeta(href: string): Promise<Metadata> {
  const p = await getPost(href);
  if (!p) return { title: "Матеріал не знайдено" };
  return {
    title: p.title,
    description: p.deck || p.excerpt || undefined,
    alternates: { canonical: href },
    openGraph: { type: "article", title: p.title, images: p.img ? [p.img] : undefined, publishedTime: p.publishedAt.toISOString() },
  };
}
