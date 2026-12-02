import type { Metadata } from "next";
import Link from "next/link";
import { getModelsFull, searchModels } from "@/lib/data";
import { Empty, PageHero } from "@/components/ui";
import { Plus, Search, X, Scale } from "@/components/icons";
import { cap, first, fuelLabel, modelHref, priceRange, toQuery } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Порівняння автомобілів", description: "Порівняйте до чотирьох моделей поруч: ціна, кузов, паливо, потужність і витрата.", alternates: { canonical: "/catalogue/newcars/compare.html" } };

const num = (s: string) => { const m = s.replace(",", ".").match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };

export default async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const slugs = (first(sp.m) ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4);
  const q = (first(sp.q) ?? "").trim();
  const [items, found] = await Promise.all([getModelsFull(slugs), q ? searchModels({ q, status: "all", pageSize: 6, withPhoto: true }) : Promise.resolve(null)]);
  const cur = items.map((m) => m.slug);
  const href = (list: string[]) => toQuery("/catalogue/newcars/compare.html", { m: list.join(",") });
  const cons = (m: (typeof items)[number]) => { const v = m.trims.map((t) => num(t[4])).filter((x): x is number => !!x && x > 0); return v.length ? Math.min(...v) : null; };
  const minPrice = Math.min(...items.map((m) => m.priceMin ?? Infinity));
  const maxPower = Math.max(...items.map((m) => m.powerMax ?? 0));
  const rows: { l: string; v: (m: (typeof items)[number]) => React.ReactNode }[] = [
    { l: "Ціна", v: (m) => <span className={`font-extrabold ${m.priceMin === minPrice && items.length > 1 ? "text-moss" : "text-ember-600"}`}>{priceRange(m.priceMin, m.priceMax) ?? "—"}</span> },
    { l: "Статус", v: (m) => m.status ?? "—" },
    { l: "Кузов", v: (m) => (m.body ? cap(m.body) : "—") },
    { l: "Паливо", v: (m) => (m.fuels.length ? m.fuels.map(fuelLabel).join(", ") : "—") },
    { l: "Потужність", v: (m) => <span className={m.powerMax && m.powerMax === maxPower && items.length > 1 ? "font-extrabold text-moss" : ""}>{m.powerMax ? `до ${m.powerMax} к.с.` : "—"}</span> },
    { l: "Мін. витрата", v: (m) => (cons(m) ? `${String(cons(m)).replace(".", ",")} л/100 км` : "—") },
    { l: "Комплектацій", v: (m) => m.trims.length || "—" },
    { l: "Відгуків", v: (m) => m.reviewCount },
    { l: "Фото", v: (m) => m.photoCount || m.photos.length },
  ];
  return (
    <>
      <PageHero eyebrow="Інструменти" title="Порівняння автомобілів" sub="До чотирьох моделей поруч. Зеленим позначено найкращі показники." crumbs={[{ href: "/newcars.html", label: "Каталог" }, { label: "Порівняння" }]} />
      <section className="wrap py-10">
        {cur.length < 4 && (
          <form className="mb-8 flex max-w-2xl gap-2">
            <input type="hidden" name="m" value={cur.join(",")} />
            <label className="relative flex-1"><span className="sr-only">Знайти авто для порівняння</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input name="q" defaultValue={q} placeholder="Додати авто: введіть модель" className="input !pl-11" /></label>
            <button className="btn btn-dark">Знайти</button>
          </form>
        )}
        {found && cur.length < 4 && (
          <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {found.rows.filter((r) => !cur.includes(r.slug)).map((r) => (
              <Link key={r.slug} href={href([...cur, r.slug])} className="card lift group flex items-center gap-3 p-2 pr-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.photos[0]?.replace("/lg.webp", "/sm.webp")} alt="" className="h-16 w-24 rounded-2xl object-cover" />
                <span className="flex-1 font-bold leading-tight">{r.title}</span>
                <Plus size={18} className="text-ember" />
              </Link>
            ))}
            {found.rows.length === 0 && <p className="text-muted">За запитом «{q}» нічого не знайдено.</p>}
          </div>
        )}
        {items.length === 0 ? (
          <Empty title="Додайте авто для порівняння" text="Скористайтесь пошуком вище або натисніть значок терезів на картках у каталозі." action={<Link href="/catalogue/newcars/selection.html" className="btn btn-primary"><Scale size={18} /> Відкрити каталог</Link>} />
        ) : (
          <div className="card overflow-x-auto">
            <table className="tbl min-w-[640px]">
              <thead>
                <tr>
                  <th className="w-40">Модель</th>
                  {items.map((m) => (
                    <th key={m.slug} className="!normal-case !tracking-normal !text-ink">
                      <div className="relative">
                        <Link href={href(cur.filter((s) => s !== m.slug))} aria-label={`Прибрати ${m.title}`} className="absolute -right-1 -top-1 z-10 grid size-7 place-items-center rounded-full bg-ink text-white transition hover:bg-ember"><X size={14} /></Link>
                        <Link href={modelHref(m.slug)} className="group block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {m.photos[0] && <img src={m.photos[0].replace("/lg.webp", "/md.webp")} alt={m.title} className="aspect-[4/3] w-full rounded-2xl object-cover" />}
                          <span className="display mt-3 block text-base group-hover:text-ember">{m.title}</span>
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.l}><td className="font-bold text-muted">{r.l}</td>{items.map((m) => (<td key={m.slug} className="font-semibold">{r.v(m)}</td>))}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
