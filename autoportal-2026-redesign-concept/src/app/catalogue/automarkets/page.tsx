import type { Metadata } from "next";
import Link from "next/link";
import { dealerCities, listDealers } from "@/lib/data";
import { Empty, PageHero, Pagination } from "@/components/ui";
import { MapPin, Phone, Search, Car } from "@/components/icons";
import { first, nf, toQuery } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Автосалони України", description: "Довідник автосалонів України за містами та марками.", alternates: { canonical: "/catalogue/automarkets.html" } };

export default async function Automarkets({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const city = first(sp.city) ?? "";
  const q = (first(sp.q) ?? "").trim();
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const [cities, res] = await Promise.all([dealerCities(), listDealers({ city, q, page, pageSize: 24 })]);
  const total = cities.reduce((a, b) => a + b.c, 0);
  return (
    <>
      <PageHero eyebrow="Сервіси" title={<>Автосалони України <span className="text-white/40">· {nf(total)}</span></>} sub="Довідник з архіву АвтоПорталу — дані 2010-х, актуальність контактів перевіряйте перед візитом." crumbs={[{ label: "Автосалони" }]}>
        <form className="flex max-w-xl gap-2">
          <label className="relative flex-1"><span className="sr-only">Пошук</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40" /><input name="q" defaultValue={q} placeholder="Назва, марка або адреса" className="input !h-13 !border-white/10 !bg-white/10 !pl-11 !text-white placeholder:!text-white/40" /></label>
          {city && <input type="hidden" name="city" value={city} />}
          <button className="btn btn-primary">Знайти</button>
        </form>
      </PageHero>
      <section className="wrap py-10">
        <div className="hide-scroll -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={toQuery("/catalogue/automarkets.html", { q })} className={`chip ${!city ? "is-on" : ""}`}>Усі міста</Link>
          {cities.slice(0, 14).map((c) => (<Link key={c.city} href={toQuery("/catalogue/automarkets.html", { q, city: c.city })} className={`chip ${city === c.city ? "is-on" : ""}`}>{c.city} <span className="text-xs opacity-60">{c.c}</span></Link>))}
        </div>
        {res.rows.length ? (
          <>
            <p className="mb-4 text-sm font-bold text-muted">Знайдено: {nf(res.total)}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {res.rows.map((d) => (
                <article key={d.id} className="card lift flex flex-col p-6">
                  <p className="display text-lg">{d.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ember"><MapPin size={13} /> {d.city}</p>
                  {d.brands && <p className="mt-4 flex items-start gap-2 text-sm text-muted"><Car size={16} className="mt-0.5 shrink-0" /> {d.brands}</p>}
                  {d.addr && <p className="mt-2 text-sm font-semibold">{d.addr}</p>}
                  {d.phone && <a href={`tel:${d.phone.replace(/[^\d+]/g, "")}`} className="btn btn-ghost btn-sm mt-5 self-start"><Phone size={15} /> {d.phone}</a>}
                </article>
              ))}
            </div>
          </>
        ) : <Empty title="Нічого не знайдено" text="Змініть запит або місто." action={<Link href="/catalogue/automarkets.html" className="btn btn-dark">Скинути</Link>} />}
        <Pagination page={page} pages={res.pages} base="/catalogue/automarkets.html" params={{ q, city }} />
      </section>
    </>
  );
}
