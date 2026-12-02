import type { Metadata } from "next";
import Link from "next/link";
import { getKv } from "@/lib/data";
import { PageHero, Alert } from "@/components/ui";
import { Trophy } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Рейтинг продажів авто", description: "Найпродаваніші моделі та марки в Україні за даними Укравтопрому.", alternates: { canonical: "/rating.html" } };

type Tab = { title: string; rows: { cells: string[]; href: string | null }[] };

export default async function Rating() {
  const tabs = await getKv<Tab[]>("rating", []);
  return (
    <>
      <PageHero eyebrow="Аналітика" title="Рейтинг продажів авто" sub="Архівні дані Укравтопрому: статистика доступна до квітня 2021 включно." crumbs={[{ label: "Рейтинг продажів" }]} />
      <section className="wrap py-12">
        <div className="mb-6"><Alert>Останній доступний період — квітень 2021. Дані взято з архіву порталу.</Alert></div>
        <div className="grid gap-6 lg:grid-cols-2">
          {tabs.map((t) => (
            <div key={t.title} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-line px-6 py-5"><Trophy size={20} className="text-ember" /><h2 className="display text-lg">{t.title}</h2></div>
              <table className="tbl"><thead><tr><th className="w-14">№</th><th>{t.title.includes("брендами") ? "Марка" : "Модель"}</th><th className="text-right">Продажі, шт.</th></tr></thead>
                <tbody>{t.rows.map((r) => (<tr key={r.cells[0]}><td className="font-extrabold text-muted">{r.cells[0]}</td><td className="font-bold">{r.cells[1]}</td><td className="text-right font-extrabold text-ember-600">{r.cells[2]}</td></tr>))}</tbody></table>
            </div>
          ))}
        </div>
        <div className="mt-8"><Link href="/catalogue/newcars/selection.html" className="btn btn-dark">Підібрати авто</Link></div>
      </section>
    </>
  );
}
