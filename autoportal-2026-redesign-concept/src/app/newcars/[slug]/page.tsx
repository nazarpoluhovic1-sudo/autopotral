import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Camera, Fuel, Gauge, MapPin, MessagesSquare, Phone, ExternalLink, Flag, Calendar, Zap, Car, Cog, Plus } from "@/components/icons";
import { Gallery } from "@/components/gallery";
import { ModelCard, PostCard, ReviewCard } from "@/components/cards";
import { CompareButton } from "@/components/compare";
import { FavButton } from "@/components/fav-button";
import { ShareButton } from "@/components/share-button";
import { Breadcrumbs, PageHero, SectionHead, Stars, getFavSet } from "@/components/ui";
import {
  dealerCountForBrand,
  dealersForBrand,
  getBrand,
  getBrands,
  getModel,
  getModelCards,
  listPosts,
  listReviews,
  modelsByBrand,
  popularModels,
  reviewStats,
} from "@/lib/data";
import { cap, fuelLabel, nf, plural, priceRange } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (brand) {
    return {
      title: `Нові авто ${brand.name} в Україні: модельний ряд і ціни`,
      description: brand.intro || `Модельний ряд ${brand.name}: комплектації, ціни, відгуки.`,
      alternates: { canonical: `/newcars/${slug}.html` },
    };
  }
  const m = await getModel(slug);
  if (!m) return { title: "Модель не знайдено" };
  return {
    title: `Продаж ${m.title} — ціни, відгуки, характеристики`,
    description: m.description || `${m.title}: комплектації, ціни, фото та відгуки власників.`,
    alternates: { canonical: `/newcars/${slug}.html` },
    openGraph: { images: m.photos[0] ? [m.photos[0]] : undefined },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (brand) return <BrandView slug={slug} />;
  const m = await getModel(slug);
  if (!m) notFound();
  return <ModelView slug={slug} />;
}

/* ------------------------------ Brand ------------------------------ */

async function BrandView({ slug }: { slug: string }) {
  const brand = (await getBrand(slug))!;
  const [list, fav, dcount, tds] = await Promise.all([
    modelsByBrand(slug),
    getFavSet(),
    dealerCountForBrand(brand.name),
    listPosts({ kinds: ["testdrive"], q: brand.name, pageSize: 3 }),
  ]);
  const current = list.filter((m) => m.status !== "Знято з виробництва");
  const archive = list.filter((m) => m.status === "Знято з виробництва");
  return (
    <>
      <PageHero
        eyebrow={`Каталог · ${brand.country ?? "Марка"}`}
        title={`Нові авто ${brand.name} в Україні`}
        sub={brand.intro}
        crumbs={[{ href: "/newcars.html", label: "Каталог" }, { label: brand.name }]}
        aside={
          // eslint-disable-next-line @next/next/no-img-element
          brand.logo ? <div className="grid size-28 place-items-center rounded-[28px] bg-white p-5 shadow-lift"><img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" /></div> : null
        }
      >
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-white/70">
          {brand.country && <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><Flag size={15} /> {brand.country}</span>}
          {brand.founded && <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><Calendar size={15} /> Засновано {brand.founded}</span>}
          {brand.site && <a href={brand.site} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-ember hover:text-white"><ExternalLink size={15} /> {brand.site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>}
          <Link href={`/catalogue/automarkets.html?q=${encodeURIComponent(brand.name)}`} className="flex items-center gap-2 rounded-full bg-ember px-4 py-2 text-white"><MapPin size={15} /> Де купити · {dcount}</Link>
        </div>
      </PageHero>

      <section className="wrap py-12">
        <SectionHead kicker="Модельний ряд" title={`${brand.name}: ${current.length} ${plural(current.length, "модель", "моделі", "моделей")} у продажу`} />
        {current.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {current.map((m) => (<ModelCard key={m.slug} m={m} fav={fav.has(m.slug)} />))}
          </div>
        ) : (
          <p className="card p-8 text-muted">Зараз моделі {brand.name} офіційно не продаються. Дивіться архів нижче.</p>
        )}

        {brand.about.length > 0 && (
          <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_2fr]">
            <div><p className="eyebrow mb-2">Історія</p><h2 className="display text-2xl">Про {brand.name}</h2></div>
            <div className="card space-y-4 p-7 leading-relaxed text-[#2b3040]">{brand.about.map((p, i) => (<p key={i}>{p}</p>))}</div>
          </div>
        )}

        {tds.rows.length > 0 && (
          <div className="mt-16">
            <SectionHead kicker="За кермом" title={`Тест-драйви ${brand.name}`} href="/test-drives.html" />
            <div className="grid gap-5 md:grid-cols-3">{tds.rows.map((p) => (<PostCard key={p.id} p={p} />))}</div>
          </div>
        )}

        {archive.length > 0 && (
          <div className="mt-16">
            <SectionHead kicker="Архів" title={`Архів моделей ${brand.name}`} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {archive.slice(0, 24).map((m) => (<ModelCard key={m.slug} m={m} fav={fav.has(m.slug)} />))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

/* ------------------------------ Model ------------------------------ */

const num = (s: string) => {
  const m = s.replace(",", ".").match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
};

async function ModelView({ slug }: { slug: string }) {
  const m = (await getModel(slug))!;
  const brand = await getBrand(m.brandSlug);
  const [fav, stats, rev, tds, gens, rivals, similar, dealers, dcount] = await Promise.all([
    getFavSet(),
    reviewStats(slug),
    listReviews({ modelSlug: slug, pageSize: 3 }),
    listPosts({ kinds: ["testdrive"], modelSlug: slug, pageSize: 2 }),
    getModelCards(m.generations.filter((s) => s !== slug)),
    getModelCards(m.rivals),
    popularModels(4, { body: m.body ?? undefined, excludeSlug: slug }),
    brand ? dealersForBrand(brand.name, 3) : Promise.resolve([]),
    brand ? dealerCountForBrand(brand.name) : Promise.resolve(0),
  ]);
  const brands = await getBrands();
  const bmap = new Map(brands.map((b) => [b.slug, b.name]));
  const price = priceRange(m.priceMin, m.priceMax);
  const groups = new Map<string, typeof m.trims>();
  for (const t of m.trims) groups.set(t[6], [...(groups.get(t[6]) ?? []), t]);
  const cons = m.trims.map((t) => num(t[4])).filter((x): x is number => !!x && x > 0);
  const photos = m.photos.length ? m.photos : [];
  const img0 = photos[0]?.replace("/lg.webp", "/md.webp") ?? null;

  const specs = [
    { i: <Car size={20} />, l: "Кузов", v: m.body ? cap(m.body) : "—" },
    { i: <Fuel size={20} />, l: "Паливо", v: m.fuels.length ? m.fuels.map(fuelLabel).join(", ") : "—" },
    { i: <Gauge size={20} />, l: "Потужність", v: m.powerMax ? `до ${m.powerMax} к.с.` : "—" },
    { i: m.fuels.includes("Електрика") ? <Zap size={20} /> : <Fuel size={20} />, l: "Витрата", v: cons.length ? `від ${Math.min(...cons).toString().replace(".", ",")} л/100 км` : "—" },
    { i: <Cog size={20} />, l: "Комплектацій", v: String(m.trims.length || "—") },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.title,
    image: photos.slice(0, 4),
    description: m.description,
    brand: brand ? { "@type": "Brand", name: brand.name } : undefined,
    offers: m.priceMin ? { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: m.priceMin, highPrice: m.priceMax ?? m.priceMin } : undefined,
    aggregateRating: stats.avg ? { "@type": "AggregateRating", ratingValue: stats.avg.toFixed(1), reviewCount: stats.count } : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="wrap pt-6">
        <Breadcrumbs items={[{ href: "/newcars.html", label: "Каталог" }, { href: `/newcars/${m.brandSlug}.html`, label: brand?.name ?? m.brandSlug }, { label: m.name }]} />
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {m.status && <span className={`badge ${m.status === "Випускається" ? "badge-moss" : m.status === "Анонс" ? "badge-ember" : ""}`}>{m.status}</span>}
              {m.body && <span className="badge badge-soft capitalize">{m.body}</span>}
            </div>
            <h1 className="display text-[clamp(1.8rem,4vw,3rem)]">{m.title}</h1>
            {stats.avg && (
              <a href={`/newcars/${slug}/comments.html`} className="mt-3 inline-flex items-center gap-2 text-sm font-bold">
                <Stars value={stats.avg} /> {stats.avg.toFixed(1).replace(".", ",")} <span className="text-muted">· {nf(m.reviewCount || stats.count)} {plural(m.reviewCount || stats.count, "відгук", "відгуки", "відгуків")}</span>
              </a>
            )}
          </div>
          {brand?.logo && (
            <Link href={`/newcars/${brand.slug}.html`} className="hidden size-20 place-items-center rounded-3xl border border-line bg-white p-3 transition hover:shadow-soft sm:grid" aria-label={brand.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logo} alt={brand.name} className="max-h-full max-w-full object-contain" />
            </Link>
          )}
        </div>
      </section>

      <section className="wrap mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <Gallery photos={photos} alt={m.title} total={m.photoCount} />
          <nav className="hide-scroll mt-6 flex gap-2 overflow-x-auto" aria-label="Розділи сторінки">
            <a href="#specs" className="chip">Характеристики</a>
            <a href="#mods" className="chip">Комплектації та ціни</a>
            <Link href={`/newcars/${slug}/foto.html`} className="chip"><Camera size={15} /> Фото {m.photoCount > 0 && <span className="text-xs text-muted">{m.photoCount}</span>}</Link>
            <Link href={`/newcars/${slug}/comments.html`} className="chip"><MessagesSquare size={15} /> Відгуки {m.reviewCount > 0 && <span className="text-xs text-muted">{m.reviewCount}</span>}</Link>
          </nav>

          <div id="specs" className="mt-8 scroll-mt-28">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {specs.map((s) => (
                <div key={s.l} className="card flex flex-col gap-3 p-4">
                  <span className="text-ember">{s.i}</span>
                  <div><p className="text-xs font-bold uppercase tracking-wider text-muted">{s.l}</p><p className="mt-0.5 font-extrabold leading-tight">{s.v}</p></div>
                </div>
              ))}
            </div>
            {m.description && (
              <div className="card mt-5 p-7">
                <p className="eyebrow mb-2">Про модель</p>
                <p className="text-[1.08rem] leading-relaxed text-[#2b3040]">{m.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Price / seller aside */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="noise relative overflow-hidden rounded-[32px] bg-ink p-7 text-white shadow-lift">
            <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-ember/30 blur-[80px]" />
            <p className="eyebrow !text-white/50">{m.priceMax && m.priceMax !== m.priceMin ? "Діапазон цін" : "Ціна від"}</p>
            <p className="display mt-2 text-[clamp(2rem,3.4vw,2.6rem)]">{price ?? "Ціна уточнюється"}</p>
            {m.priceNote && <p className="mt-2 text-sm leading-snug text-white/55">{m.priceNote}</p>}
            <div className="relative mt-6 grid gap-2.5">
              <a href="#mods" className="btn btn-primary btn-lg">Дивитись комплектації <ArrowRight size={18} className="arrow" /></a>
              <Link href={`/catalogue/automarkets.html?q=${encodeURIComponent(brand?.name ?? "")}`} className="btn btn-outline btn-lg"><MapPin size={18} /> Автосалони {brand?.name}</Link>
              <Link href={`/newcars/${slug}/comments.html#review-form`} className="btn btn-ghost"><Plus size={18} /> Залишити відгук</Link>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-5 [&_.btn]:flex-1">
              <FavButton slug={slug} initial={fav.has(slug)} variant="full" />
              <CompareButton item={{ slug, title: m.title, img: img0 }} variant="full" />
            </div>
          </div>

          <div className="card mt-4 p-6">
            <p className="eyebrow mb-3">Де купити</p>
            {dealers.length > 0 ? (
              <ul className="space-y-3">
                {dealers.map((d) => (
                  <li key={d.id} className="rounded-2xl bg-paper p-4">
                    <p className="font-extrabold">{d.name}</p>
                    <p className="text-xs font-semibold text-muted">{d.city}{d.addr ? ` · ${d.addr}` : ""}</p>
                    <a href={`tel:${d.phone.replace(/[^\d+]/g, "")}`} className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-ember-600 hover:underline"><Phone size={15} /> {d.phone}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Контакти дилерів уточнюйте у довіднику автосалонів.</p>
            )}
            <Link href={`/catalogue/automarkets.html?q=${encodeURIComponent(brand?.name ?? "")}`} className="btn btn-ghost btn-sm mt-4 w-full">Усі автосалони ({dcount})</Link>
            <p className="mt-3 text-xs text-muted">Довідник з архіву АвтоПорталу — контакти перевіряйте перед візитом.</p>
          </div>
          <div className="mt-4"><ShareButton title={m.title} /></div>
        </aside>
      </section>

      {/* Trims */}
      <section id="mods" className="wrap mt-16 scroll-mt-28">
        <SectionHead kicker="Ціни" title={`Комплектації ${m.title}`} />
        {groups.size === 0 ? (
          <div className="card p-8 text-muted">Для цієї моделі комплектації в каталозі ще не додано.</div>
        ) : (
          <div className="space-y-6">
            {[...groups.entries()].map(([fuel, rows]) => (
              <div key={fuel} className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-line px-6 py-4">
                  <p className="display flex items-center gap-2 text-base">{fuel.startsWith("Електро") ? <Zap size={18} className="text-ember" /> : <Fuel size={18} className="text-ember" />} {fuel}</p>
                  <span className="text-xs font-bold text-muted">{rows.length} {plural(rows.length, "варіант", "варіанти", "варіантів")}</span>
                </div>
                <div className="hidden overflow-x-auto md:block">
                  <table className="tbl">
                    <thead><tr><th>Комплектація</th><th>Двигун</th><th>Привід</th><th>Потужність</th><th>Витрата</th><th className="text-right">Ціна</th></tr></thead>
                    <tbody>
                      {rows.map((t, i) => (
                        <tr key={i}>
                          <td className="font-extrabold">{t[0]}</td><td>{t[1]}</td><td>{t[2]}</td><td>{t[3]}</td><td>{t[4]}</td>
                          <td className="whitespace-nowrap text-right font-extrabold text-ember-600">{t[5] === "—" || !t[5] ? "—" : `≈ ${t[5]}`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-line md:hidden">
                  {rows.map((t, i) => (
                    <li key={i} className="p-5">
                      <div className="flex items-start justify-between gap-3"><p className="font-extrabold">{t[0]}</p><p className="whitespace-nowrap font-extrabold text-ember-600">{t[5] === "—" || !t[5] ? "—" : `≈ ${t[5]}`}</p></div>
                      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs"><div><dt className="text-muted">Двигун</dt><dd className="font-bold">{t[1]}</dd></div><div><dt className="text-muted">Привід</dt><dd className="font-bold">{t[2]}</dd></div><div><dt className="text-muted">Потужність</dt><dd className="font-bold">{t[3]}</dd></div><div><dt className="text-muted">Витрата</dt><dd className="font-bold">{t[4]}</dd></div></dl>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-xs text-muted">{m.priceNote || "Ціни орієнтовні. Актуальні ціни уточнюйте в дилерів."}</p>
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="wrap mt-16">
        <SectionHead kicker="Досвід власників" title={`Відгуки про ${m.name}`} href={`/newcars/${slug}/comments.html`} cta="Усі відгуки" />
        {rev.rows.length ? (
          <div className="grid gap-5 lg:grid-cols-3">{rev.rows.map(({ r }) => (<ReviewCard key={r.id} r={r} />))}</div>
        ) : (
          <div className="card flex flex-wrap items-center justify-between gap-4 p-8"><p className="text-muted">Відгуків ще немає — станьте першим.</p><Link href={`/newcars/${slug}/comments.html#review-form`} className="btn btn-primary">Залишити відгук</Link></div>
        )}
      </section>

      {tds.rows.length > 0 && (
        <section className="wrap mt-16">
          <SectionHead kicker="За кермом" title="Тест-драйви моделі" href="/test-drives.html" />
          <div className="grid gap-5 md:grid-cols-2">{tds.rows.map((p) => (<PostCard key={p.id} p={p} variant="feature" />))}</div>
        </section>
      )}

      {gens.length > 0 && (
        <section className="wrap mt-16">
          <SectionHead kicker="Покоління" title={`Інші покоління ${m.name}`} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{gens.map((x) => (<ModelCard key={x.slug} m={x} brand={bmap.get(x.brandSlug)} fav={fav.has(x.slug)} />))}</div>
        </section>
      )}
      {rivals.length > 0 && (
        <section className="wrap mt-16">
          <SectionHead kicker="Конкуренти" title={`Конкуренти ${m.title}`} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{rivals.slice(0, 4).map((x) => (<ModelCard key={x.slug} m={x} brand={bmap.get(x.brandSlug)} fav={fav.has(x.slug)} />))}</div>
          <div className="mt-5"><Link href={`/catalogue/newcars/compare.html?m=${[slug, ...rivals.slice(0, 3).map((r) => r.slug)].join(",")}`} className="btn btn-dark">Порівняти з конкурентами <ArrowRight size={18} className="arrow" /></Link></div>
        </section>
      )}
      {similar.length > 0 && (
        <section className="wrap mt-16">
          <SectionHead kicker="Схожі оголошення" title="Вам може сподобатись" href={m.body ? `/catalogue/newcars/selection.html?body=${encodeURIComponent(m.body)}` : "/catalogue/newcars/selection.html"} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{similar.map((x) => (<ModelCard key={x.slug} m={x} brand={bmap.get(x.brandSlug)} fav={fav.has(x.slug)} />))}</div>
        </section>
      )}
    </>
  );
}
