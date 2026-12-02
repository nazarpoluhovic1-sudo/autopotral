import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calculator, Scale, SlidersHorizontal, GraduationCap, Eye, Search, Star, Play, Car, ShieldCheck, BookOpen } from "@/components/icons";
import { bodyCounts, getBrands, getModelCards, listPosts, listReviews, listVideos, PRICE_BUCKETS, BODY_TYPES, siteStats } from "@/lib/data";
import { ModelCard, PostCard, ReviewCard, VideoCard } from "@/components/cards";
import { Reveal, SectionHead, getFavSet } from "@/components/ui";
import { cap, catalogHref, modelHref, nf, priceRange } from "@/lib/format";

export const dynamic = "force-dynamic";

const HOT = ["zaz-forza", "zaz-vida", "renault-duster-2010", "hyundai-ix35", "nissan-juke", "geely-ck-2", "chevrolet-cruze", "ford-kuga"];

export default async function Home() {
  const [brands, stats, counts, hot, news, tds, vids, rev, arts, fav] = await Promise.all([
    getBrands(),
    siteStats(),
    bodyCounts(),
    getModelCards(HOT),
    listPosts({ kinds: ["news"], pageSize: 5 }),
    listPosts({ kinds: ["testdrive"], pageSize: 3 }),
    listVideos(1, 4),
    listReviews({ pageSize: 6 }),
    listPosts({ kinds: ["article", "pub"], pageSize: 3 }),
    getFavSet(),
  ]);
  const bmap = new Map(brands.map((b) => [b.slug, b.name]));
  const selectBrands = [...brands].filter((b) => b.modelsCount > 0).sort((a, b) => a.name.localeCompare(b.name, "uk"));
  const topBrands = ["audi", "bmw", "volkswagen", "toyota", "mercedesbenz", "renault", "hyundai", "ford", "kia", "nissan", "peugeot", "skoda", "mazda", "honda", "volvo", "lexus"]
    .map((s) => brands.find((b) => b.slug === s))
    .filter(Boolean) as typeof brands;
  const heroModels = hot.filter((m) => m.photos[0]).slice(0, 3);
  const [h1, h2, h3] = heroModels;
  const lead = news.rows[0];
  const feed = news.rows.slice(1);
  const bodies = BODY_TYPES.filter((b) => counts[b]).slice(0, 8);

  return (
    <>
      {/* HERO */}
      <section className="noise relative isolate overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -left-40 top-0 -z-10 size-[560px] rounded-full bg-ember/30 blur-[140px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 -z-10 size-[460px] rounded-full bg-sky/25 blur-[140px]" />
        <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <p className="eyebrow fade-up mb-5 flex items-center gap-2"><span className="size-1.5 rounded-full bg-ember" /> З 2007 року · {nf(stats.models)} моделей у каталозі</p>
            <h1 className="display fade-up text-[clamp(2.3rem,6vw,4.6rem)]" style={{ "--d": 1 } as React.CSSProperties}>
              Усе про <span className="bg-gradient-to-r from-ember to-gold bg-clip-text text-transparent">будь-яке авто</span>, перш ніж ти його купиш
            </h1>
            <p className="fade-up mt-6 max-w-xl text-lg leading-relaxed text-white/65" style={{ "--d": 2 } as React.CSSProperties}>
              Комплектації та ціни, галереї, відгуки власників, тест-драйви редакції й калькулятори — в одному місці.
            </p>

            <form action="/catalogue/newcars/selection.html" className="fade-up mt-9 rounded-[28px] border border-white/10 bg-white/[0.07] p-3 backdrop-blur-xl" style={{ "--d": 3 } as React.CSSProperties}>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { n: "brand", l: "Марка", o: selectBrands.map((b) => [b.slug, b.name]) },
                  { n: "body", l: "Кузов", o: bodies.map((b) => [b, cap(b)]) },
                  { n: "price", l: "Ціна", o: PRICE_BUCKETS.map((b) => [b.id, b.label]) },
                ].map((f) => (
                  <label key={f.n} className="block">
                    <span className="sr-only">{f.l}</span>
                    <select name={f.n} defaultValue="" className="select !h-14 !rounded-2xl !border-white/10 !bg-ink-2 !text-white">
                      <option value="">{f.l}: будь-яка</option>
                      {f.o.map(([v, t]) => (<option key={v} value={v}>{t}</option>))}
                    </select>
                  </label>
                ))}
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <label className="relative flex-1">
                  <span className="sr-only">Пошук за назвою</span>
                  <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input name="q" placeholder="Або введіть модель: Duster, Camry…" className="input !h-14 !rounded-2xl !border-white/10 !bg-ink-2 !pl-11 !text-white placeholder:!text-white/40" />
                </label>
                <button className="btn btn-primary btn-lg">Показати авто <ArrowRight size={18} className="arrow" /></button>
              </div>
            </form>
            <div className="fade-up mt-6 flex flex-wrap items-center gap-2 text-sm text-white/60" style={{ "--d": 4 } as React.CSSProperties}>
              Популярне:
              {["кросовер", "седан", "хетчбек"].map((b) => (<Link key={b} href={catalogHref({ body: b })} className="rounded-full border border-white/15 px-3 py-1 font-semibold text-white/85 transition hover:border-ember hover:text-ember">{b}</Link>))}
              <Link href={catalogHref({ fuel: "Електрика" })} className="rounded-full border border-white/15 px-3 py-1 font-semibold text-white/85 transition hover:border-ember hover:text-ember">електро</Link>
            </div>
          </div>

          {/* Photo composition */}
          <div className="relative mx-auto aspect-[5/5.2] w-full max-w-[560px] sm:aspect-[5/4.6] lg:max-w-none">
            {h1 && (
              <Link href={modelHref(h1.slug)} className="zoom group absolute inset-x-0 left-[6%] right-0 top-0 h-[62%] overflow-hidden rounded-[32px] shadow-lift fade-up" style={{ "--d": 2 } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h1.photos[0]} alt={h1.title} className="size-full object-cover" fetchPriority="high" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-4 flex items-end justify-between text-white">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-white/70">{bmap.get(h1.brandSlug)}</p><p className="display text-xl">{h1.name}</p></div>
                  <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-extrabold text-ink">{priceRange(h1.priceMin, h1.priceMax)}</span>
                </div>
              </Link>
            )}
            {h2 && (
              <Link href={modelHref(h2.slug)} className="zoom absolute bottom-0 left-0 h-[44%] w-[52%] overflow-hidden rounded-[28px] border-4 border-ink shadow-lift fade-up" style={{ "--d": 3 } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h2.photos[0].replace("/lg.webp", "/md.webp")} alt={h2.title} className="size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <p className="absolute bottom-3 left-4 text-sm font-extrabold">{h2.title}</p>
              </Link>
            )}
            {h3 && (
              <Link href={modelHref(h3.slug)} className="zoom absolute bottom-[6%] right-0 h-[40%] w-[44%] overflow-hidden rounded-[28px] border-4 border-ink shadow-lift fade-up" style={{ "--d": 4 } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h3.photos[0].replace("/lg.webp", "/md.webp")} alt={h3.title} className="size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <p className="absolute bottom-3 left-4 text-sm font-extrabold">{h3.title}</p>
              </Link>
            )}
            <div className="fade-up absolute -left-2 top-[52%] hidden items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-ink shadow-lift sm:flex" style={{ "--d": 5 } as React.CSSProperties}>
              <span className="grid size-10 place-items-center rounded-xl bg-ember-50 text-ember"><Star size={20} fill="currentColor" /></span>
              <div><p className="text-xs font-bold text-muted">Відгуків власників</p><p className="display text-lg">6 011</p></div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="wrap grid grid-cols-2 gap-px md:grid-cols-4">
            {[
              { v: "2 693", l: "моделей у каталозі", h: "/newcars.html" },
              { v: "12 590", l: "статей та новин", h: "/news.html" },
              { v: "8 148", l: "відеооглядів", h: "/videos.html" },
              { v: "6 011", l: "відгуків власників", h: "/catalogue/comments.html" },
            ].map((s) => (
              <Link key={s.l} href={s.h} className="group flex items-center justify-between gap-3 px-1 py-6 md:px-6 md:first:pl-0">
                <div><p className="display text-2xl sm:text-3xl">{s.v}</p><p className="text-sm font-semibold text-white/50">{s.l}</p></div>
                <ArrowUpRight size={20} className="text-white/30 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BODY TYPES */}
      <section className="wrap pt-16 sm:pt-20">
        <Reveal>
          <SectionHead kicker="Категорії" title="Оберіть тип кузова" href="/catalogue/newcars/selection.html" cta="Повний підбір" />
          <div className="hide-scroll -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-8">
            {bodies.map((b) => (
              <Link key={b} href={catalogHref({ body: b })} className="card lift group flex min-w-[148px] flex-col gap-6 p-5">
                <span className="grid size-11 place-items-center rounded-2xl bg-paper text-ink transition group-hover:bg-ember group-hover:text-white"><Car size={22} /></span>
                <div><p className="font-extrabold capitalize">{b}</p><p className="text-xs font-semibold text-muted">{counts[b]} моделей</p></div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* FEATURED MODELS */}
      <section className="wrap pt-20">
        <Reveal>
          <SectionHead kicker="Каталог" title="Популярні моделі" href="/catalogue/newcars/selection.html" cta="Усі нові авто" />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {hot.slice(0, 8).map((m, i) => (
            <Reveal key={m.slug} className={i === 0 ? "sm:col-span-2 lg:row-span-1" : ""}>
              <ModelCard m={m} brand={bmap.get(m.brandSlug)} fav={fav.has(m.slug)} priority={i < 2} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* BRANDS */}
      <section className="wrap pt-20">
        <Reveal>
          <SectionHead kicker="Марки" title="Популярні марки авто в Україні" href="/newcars.html" cta="Усі марки" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {topBrands.map((b) => (
              <Link key={b.slug} href={`/newcars/${b.slug}.html`} className="card lift group flex flex-col items-center gap-3 px-3 py-6 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.logo && <img src={b.logo} alt="" loading="lazy" className="size-14 object-contain transition duration-500 group-hover:scale-110" />}
                <div><p className="font-extrabold">{b.name}</p><p className="text-xs font-semibold text-muted">{b.modelsCount} моделей</p></div>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* TOOLS */}
      <section className="wrap pt-20">
        <Reveal>
          <div className="noise relative overflow-hidden rounded-[40px] bg-ink p-6 text-white sm:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-ember/25 blur-[100px]" />
            <SectionHead kicker="Порахувати" title="Інструменти порталу" href="/goodies.html" cta="Усе корисне" dark />
            <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { h: "/goodies.html", t: "Калькулятори", d: "Розмитнення, кредит, реєстрація", i: <Calculator size={24} /> },
                { h: "/catalogue/newcars/compare.html", t: "Порівняння", d: "До чотирьох авто поруч", i: <Scale size={24} /> },
                { h: "/catalogue/newcars/selection.html", t: "Підбір авто", d: "Кузов, паливо, потужність, ціна", i: <SlidersHorizontal size={24} /> },
                { h: "/goodies/pdd.html", t: "Тести ПДР", d: "Офіційні білети з таймером", i: <GraduationCap size={24} /> },
              ].map((t) => (
                <Link key={t.h} href={t.h} className="group rounded-3xl border border-white/10 bg-white/[0.05] p-6 transition duration-500 hover:-translate-y-1 hover:border-ember/60 hover:bg-white/[0.09]">
                  <span className="grid size-12 place-items-center rounded-2xl bg-ember text-white transition group-hover:rotate-6">{t.i}</span>
                  <p className="display mt-10 text-xl">{t.t}</p>
                  <p className="mt-1 text-sm text-white/55">{t.d}</p>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* NEWS */}
      <section className="wrap pt-20">
        <Reveal>
          <SectionHead kicker="Стрічка" title="Автоновини" href="/news.html" cta="Усі новини" />
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            {lead && <PostCard p={lead} variant="feature" />}
            <div className="card p-3">
              <p className="eyebrow px-3 pb-2 pt-3">Свіжі матеріали</p>
              <div className="divide-y divide-line">
                {feed.map((p) => (<PostCard key={p.id} p={p} variant="row" />))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* TEST DRIVES */}
      <section className="mt-20 bg-paper-2 py-20">
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="За кермом" title="Тест-драйви" href="/test-drives.html" cta="Усі тест-драйви" />
            <p className="-mt-4 mb-8 max-w-2xl text-muted">Як авто поводиться в реальному житті — від редакції та колег по цеху: розгін, підвіска, витрата й дрібниці, яких немає в характеристиках.</p>
            <div className="grid gap-5 md:grid-cols-3">
              {tds.rows.map((p) => (<PostCard key={p.id} p={p} />))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* VIDEOS */}
      <section className="bg-ink py-20 text-white">
        <div className="wrap">
          <Reveal>
            <SectionHead kicker="Дивитися" title="Відеоогляди" href="/videos.html" cta="Усі відео" dark />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 [&_.card]:border-white/10 [&_.card]:bg-ink-2 [&_h3]:text-white [&_p]:text-white/50">
              {vids.rows.map((v) => (<VideoCard key={v.slug} v={v} />))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="wrap pt-20">
        <Reveal>
          <SectionHead kicker="Досвід" title="Відгуки власників" href="/catalogue/comments.html" cta="Усі відгуки" />
          <div className="hide-scroll -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
            {rev.rows.map(({ r, modelTitle, modelPhoto }) => (
              <div key={r.id} className="w-[min(86vw,420px)] shrink-0 snap-start [&>article]:h-full">
                <ReviewCard r={r} car={modelTitle} carHref={`/newcars/${r.modelSlug}/comments.html`} photo={modelPhoto} />
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ARTICLES */}
      <section className="wrap pt-20">
        <Reveal>
          <SectionHead kicker="Читати" title="Статті та огляди" href="/articles/" cta="Усі статті" />
          <div className="grid gap-5 md:grid-cols-3">
            {arts.rows.map((p) => (<PostCard key={p.id} p={p} />))}
          </div>
        </Reveal>
      </section>

      {/* ABOUT */}
      <section className="wrap pt-20">
        <Reveal>
          <div className="grid items-center gap-10 rounded-[40px] border border-line bg-white p-8 sm:p-14 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="eyebrow mb-3">Про сайт</p>
              <h2 className="display text-[clamp(1.6rem,3vw,2.4rem)]">АвтоПортал — стартова сторінка автомобіліста в Україні</h2>
              <p className="mt-5 leading-relaxed text-muted">Проєкт висвітлює всі напрями автомобільного ринку: нові авто, новини, статті, тест-драйви та унікальні сервіси для автомобілістів. Обрати авто просто — завдяки підбору за параметрами, порівнянню та докладним сторінкам моделей з комплектаціями, галереями й відгуками власників. Щодня портал відвідує понад 100 000 людей. Сайт існує з 1 березня 2007 року.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/about.html" className="btn btn-dark">Читати далі <ArrowRight size={18} className="arrow" /></Link>
                <Link href="/contacts.html" className="btn btn-outline">Зв’язатися</Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { i: <ShieldCheck size={22} />, t: "Перевірена інформація", d: "Авторські матеріали редакції" },
                { i: <BookOpen size={22} />, t: "Довідники", d: "Глосарій, СТО, автошколи" },
                { i: <Play size={22} />, t: "Відео", d: "Понад 8 000 роликів" },
                { i: <Eye size={22} />, t: "100 000+", d: "відвідувачів щодня" },
              ].map((x) => (
                <div key={x.t} className="rounded-3xl bg-paper p-5"><span className="text-ember">{x.i}</span><p className="mt-5 font-extrabold">{x.t}</p><p className="text-sm text-muted">{x.d}</p></div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
