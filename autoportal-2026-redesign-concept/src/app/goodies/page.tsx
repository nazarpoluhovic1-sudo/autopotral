import type { Metadata } from "next";
import Link from "next/link";
import { getKv } from "@/lib/data";
import { PageHero, SectionHead } from "@/components/ui";
import { ArrowUpRight, Banknote, BookOpen, Calculator, GraduationCap, KeyRound, Receipt, Wrench, Landmark, Route, Car } from "@/components/icons";
import { nf } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Корисне для автолюбителів", description: "Калькулятори розмитнення, автокредиту й реєстрації, довідники СТО, автошкіл, таксі та прокату.", alternates: { canonical: "/goodies.html" } };

export default async function Goodies() {
  const dirs = await getKv<Record<string, string[]>>("dirs", {});
  const count = (k: string) => (dirs[k] ?? []).reduce((a, s) => a + (Number(s.match(/(\d+)\s*$/)?.[1]) || 0), 0);
  const tools = [
    { h: "/goodies/customs.html", t: "Калькулятор розмитнення", d: "Мито, акциз і ПДВ для авто з-за кордону.", i: <Calculator size={24} /> },
    { h: "/goodies/registration_costs.html", t: "Витрати на реєстрацію", d: "Скільки коштує поставити нове авто на облік.", i: <Receipt size={24} /> },
    { h: "/goodies/credit.html", t: "Автокредит", d: "Щомісячний платіж і переплата за ануїтетною схемою.", i: <Banknote size={24} /> },
    { h: "/goodies/pdd.html", t: "Іспит ПДР", d: "Тренажер тесту на водійські права.", i: <GraduationCap size={24} /> },
    { h: "/goodies/glossary.html", t: "Глосарій", d: "Автомобільні терміни простими словами.", i: <BookOpen size={24} /> },
  ];
  const cos = [
    { k: "service", t: "СТО", i: <Wrench size={22} /> },
    { k: "schools", t: "Автошколи", i: <GraduationCap size={22} /> },
    { k: "taxi", t: "Таксі", i: <Car size={22} /> },
    { k: "rents", t: "Прокат авто", i: <KeyRound size={22} /> },
    { k: "autoclubs", t: "Автоклуби", i: <Route size={22} /> },
    { k: "demounts", t: "Розбирання", i: <Landmark size={22} /> },
  ];
  return (
    <>
      <PageHero eyebrow="Сервіси" title="Корисне для автолюбителів" sub="Калькулятори, довідники компаній і матеріали, які знадобляться до та після покупки авто." crumbs={[{ label: "Корисне" }]} />
      <section className="wrap py-12">
        <SectionHead kicker="Інструменти" title="Калькулятори й тренажери" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.h} href={t.h} className="card lift group relative p-7"><ArrowUpRight size={18} className="absolute right-6 top-6 text-line transition group-hover:text-ember" /><span className="grid size-12 place-items-center rounded-2xl bg-ember-50 text-ember transition group-hover:bg-ember group-hover:text-white">{t.i}</span><p className="display mt-8 text-xl">{t.t}</p><p className="mt-1 text-sm text-muted">{t.d}</p></Link>
          ))}
        </div>
        <div className="mt-16"><SectionHead kicker="Довідники" title="Корисні автокомпанії" /></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cos.map((c) => (
            <Link key={c.k} href={`/goodies/${c.k}.html`} className="card lift flex items-center gap-4 p-6"><span className="grid size-12 place-items-center rounded-2xl bg-paper text-ink">{c.i}</span><div><p className="font-extrabold">{c.t}</p><p className="text-sm text-muted">{nf(count(c.k))} компаній</p></div></Link>
          ))}
        </div>
      </section>
    </>
  );
}
