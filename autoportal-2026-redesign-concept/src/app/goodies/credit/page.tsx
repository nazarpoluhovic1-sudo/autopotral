import type { Metadata } from "next";
import Link from "next/link";
import { CreditCalc } from "@/components/calculators";
import { getPage } from "@/lib/data";
import { PageHero, Prose } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Автокредит", description: "Щомісячний платіж і переплата за ануїтетною схемою.", alternates: { canonical: "/goodies/credit.html" } };

export default async function Page() {
  const p = await getPage("credit");
  return (
    <>
      <PageHero eyebrow="Калькулятор" title="Автокредит" sub="Щомісячний платіж і переплата за ануїтетною схемою." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: "Автокредит" }]} />
      <section className="wrap py-10">
        <CreditCalc />
        {p?.html && <div className="card mt-10 p-6 sm:p-10"><Prose html={p.html} /></div>}
        <div className="mt-8 flex flex-wrap gap-2"><Link className="chip" href="/goodies/customs.html">Розмитнення</Link><Link className="chip" href="/goodies/credit.html">Автокредит</Link><Link className="chip" href="/goodies/registration_costs.html">Реєстрація</Link><Link className="chip" href="/catalogue/newcars/selection.html">Підбір авто</Link></div>
      </section>
    </>
  );
}
