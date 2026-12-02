import type { Metadata } from "next";
import Link from "next/link";
import { CustomsCalc } from "@/components/calculators";
import { getPage } from "@/lib/data";
import { PageHero, Prose } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Калькулятор розмитнення", description: "Мито, акциз і ПДВ для авто з-за кордону.", alternates: { canonical: "/goodies/customs.html" } };

export default async function Page() {
  const p = await getPage("customs");
  return (
    <>
      <PageHero eyebrow="Калькулятор" title="Калькулятор розмитнення" sub="Мито, акциз і ПДВ для авто з-за кордону." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: "Калькулятор розмитнення" }]} />
      <section className="wrap py-10">
        <CustomsCalc />
        {p?.html && <div className="card mt-10 p-6 sm:p-10"><Prose html={p.html} /></div>}
        <div className="mt-8 flex flex-wrap gap-2"><Link className="chip" href="/goodies/customs.html">Розмитнення</Link><Link className="chip" href="/goodies/credit.html">Автокредит</Link><Link className="chip" href="/goodies/registration_costs.html">Реєстрація</Link><Link className="chip" href="/catalogue/newcars/selection.html">Підбір авто</Link></div>
      </section>
    </>
  );
}
