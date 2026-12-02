import type { Metadata } from "next";
import Link from "next/link";
import { RegCalc } from "@/components/calculators";
import { getPage } from "@/lib/data";
import { PageHero, Prose } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Витрати на реєстрацію", description: "Скільки коштує поставити нове авто на облік у сервісному центрі МВС.", alternates: { canonical: "/goodies/registration_costs.html" } };

export default async function Page() {
  const p = await getPage("registration_costs");
  return (
    <>
      <PageHero eyebrow="Калькулятор" title="Витрати на реєстрацію" sub="Скільки коштує поставити нове авто на облік у сервісному центрі МВС." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: "Витрати на реєстрацію" }]} />
      <section className="wrap py-10">
        <RegCalc />
        {p?.html && <div className="card mt-10 p-6 sm:p-10"><Prose html={p.html} /></div>}
        <div className="mt-8 flex flex-wrap gap-2"><Link className="chip" href="/goodies/customs.html">Розмитнення</Link><Link className="chip" href="/goodies/credit.html">Автокредит</Link><Link className="chip" href="/goodies/registration_costs.html">Реєстрація</Link><Link className="chip" href="/catalogue/newcars/selection.html">Підбір авто</Link></div>
      </section>
    </>
  );
}
