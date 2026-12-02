import type { Metadata } from "next";
import Link from "next/link";
import { getBrands } from "@/lib/data";
import { Empty, PageHero } from "@/components/ui";
import { Search, ArrowUpRight } from "@/components/icons";
import { first, plural, toQuery } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Каталог нових авто: усі марки",
  description: "Модельні ряди, покоління та характеристики нових автомобілів, які продаються в Україні. 120+ брендів.",
  alternates: { canonical: "/newcars.html" },
};

export default async function NewCars({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = (first(sp.q) ?? "").trim().toLowerCase();
  const country = first(sp.country) ?? "";
  const all = await getBrands();
  const countries = [...new Set(all.map((b) => b.country).filter(Boolean))] as string[];
  const counts = new Map<string, number>();
  all.forEach((b) => b.country && counts.set(b.country, (counts.get(b.country) ?? 0) + 1));
  const topCountries = countries.sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0)).slice(0, 8);
  const list = all.filter((b) => (!q || b.name.toLowerCase().includes(q)) && (!country || b.country === country));

  return (
    <>
      <PageHero
        eyebrow="Каталог"
        title={<>Каталог нових авто <span className="text-white/40">· {all.length} брендів</span></>}
        sub="Модельні ряди, покоління та характеристики нових автомобілів, які продаються в Україні."
        crumbs={[{ label: "Каталог" }]}
      >
        <form className="flex max-w-xl gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Пошук марки</span>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input name="q" defaultValue={q} placeholder="Знайти марку: Toyota, BMW…" className="input !h-13 !border-white/10 !bg-white/10 !pl-11 !text-white placeholder:!text-white/40" />
          </label>
          {country && <input type="hidden" name="country" value={country} />}
          <button className="btn btn-primary">Знайти</button>
        </form>
      </PageHero>
      <section className="wrap py-10">
        <div className="hide-scroll -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={toQuery("/newcars.html", { q })} className={`chip ${!country ? "is-on" : ""}`}>Усі країни</Link>
          {topCountries.map((c) => (
            <Link key={c} href={toQuery("/newcars.html", { q, country: c })} className={`chip ${country === c ? "is-on" : ""}`}>{c} <span className="text-xs opacity-60">{counts.get(c)}</span></Link>
          ))}
        </div>
        {list.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {list.map((b) => (
              <Link key={b.slug} href={`/newcars/${b.slug}.html`} className="card lift group relative flex flex-col items-center gap-4 px-4 py-7 text-center">
                <ArrowUpRight size={16} className="absolute right-4 top-4 text-line transition group-hover:text-ember" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.logo ? <img src={b.logo} alt="" loading="lazy" className="size-16 object-contain transition duration-500 group-hover:scale-110" /> : <span className="size-16 rounded-full bg-paper" />}
                <div>
                  <p className="font-extrabold">{b.name}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{b.archive ? "архів моделей" : `${b.modelsCount} ${plural(b.modelsCount, "модель", "моделі", "моделей")}`}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Empty title="Марку не знайдено" text="Перевірте написання або оберіть іншу країну." action={<Link href="/newcars.html" className="btn btn-dark">Показати всі марки</Link>} />
        )}
      </section>
    </>
  );
}
