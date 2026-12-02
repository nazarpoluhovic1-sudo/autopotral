import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ArrowRight, Clock, ShieldCheck, GraduationCap, ExternalLink } from "@/components/icons";

export const metadata: Metadata = { title: "Іспит ПДР онлайн: тренажер", description: "Тренажер тесту на водійські права: 20 питань, 20 хвилин.", alternates: { canonical: "/goodies/pdd.html" } };

export default function Pdd() {
  return (
    <>
      <PageHero eyebrow="Тренажер" title="Іспит ПДР онлайн" sub="На 20 питань білета дається 20 хвилин. Три неправильні відповіді — іспит припиняється. Все серйозно, як на справжньому іспиті." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: "Іспит ПДР" }]} />
      <section className="wrap py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {[{ i: <Clock size={24} />, t: "20 хвилин", d: "На 20 питань одного білета." }, { i: <ShieldCheck size={24} />, t: "3 помилки", d: "Після третьої неправильної відповіді іспит припиняється." }, { i: <GraduationCap size={24} />, t: "Офіційні білети", d: "У режимі тренування — підказка з ПДР під кожним питанням." }].map((x) => (
            <div key={x.t} className="card p-7"><span className="grid size-12 place-items-center rounded-2xl bg-ember-50 text-ember">{x.i}</span><p className="display mt-6 text-xl">{x.t}</p><p className="mt-1 text-muted">{x.d}</p></div>
          ))}
        </div>
        <div className="noise relative mt-8 overflow-hidden rounded-[36px] bg-ink p-8 text-white sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-ember/30 blur-[90px]" />
          <h2 className="display relative text-2xl sm:text-3xl">Тренажер працює на оригінальному АвтоПорталі</h2>
          <p className="relative mt-3 max-w-2xl text-white/65">Перевірка відповідей і таймер виконуються на сервері оригінального тренажера, тому тести відкриваються на autoportal.ua.</p>
          <div className="relative mt-7 flex flex-wrap gap-3">
            <a className="btn btn-primary btn-lg" target="_blank" rel="noopener noreferrer" href="https://autoportal.ua/goodies/pdd/examen.html">Скласти іспит <ArrowRight size={18} className="arrow" /></a>
            <a className="btn btn-outline btn-lg" target="_blank" rel="noopener noreferrer" href="https://autoportal.ua/goodies/pdd.html">Тренування за білетами <ExternalLink size={18} /></a>
            <a className="btn btn-ghost btn-lg" target="_blank" rel="noopener noreferrer" href="https://autoportal.ua/goodies/pdd/rules.html">Правила дорожнього руху</a>
          </div>
        </div>
      </section>
    </>
  );
}
