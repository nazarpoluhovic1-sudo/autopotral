import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { ContactForm } from "@/components/forms";
import { getUser } from "@/lib/auth";
import { Linkedin, MapPin, Send, Youtube, Mail } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Контакти", description: "Контакти редакції АвтоПорталу: адреса, соцмережі, форма зворотного зв’язку.", alternates: { canonical: "/contacts.html" } };

export default async function Contacts() {
  const user = await getUser();
  return (
    <>
      <PageHero eyebrow="Зв’язок" title="Контакти" sub="Ми завжди раді відповісти на ваші запитання й пропозиції. Напишіть — прочитаємо всі листи." crumbs={[{ label: "Контакти" }]} />
      <section className="wrap grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <div className="card p-7"><p className="eyebrow mb-3">Адреса редакції</p><p className="flex gap-3 text-lg font-bold"><MapPin className="mt-1 shrink-0 text-ember" size={20} /> 03066, Київ, Охтирський провулок, 7, корпус 1Е</p></div>
          <div className="card p-7">
            <p className="eyebrow mb-4">Ми в соцмережах</p>
            <div className="grid gap-2">
              {[{ h: "https://t.me/autoportalu", l: "Telegram", i: <Send size={18} /> }, { h: "https://www.youtube.com/@autoportalua", l: "YouTube", i: <Youtube size={18} /> }, { h: "https://www.linkedin.com/company/141153900", l: "LinkedIn", i: <Linkedin size={18} /> }].map((s) => (
                <a key={s.h} href={s.h} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 font-bold transition hover:bg-ember hover:text-white"><span>{s.i}</span> {s.l}</a>
              ))}
            </div>
          </div>
          <div className="card flex flex-wrap gap-3 p-7"><Link href="/about.html" className="btn btn-outline btn-sm">Про проєкт</Link><Link href="/commercial.html" className="btn btn-outline btn-sm">Реклама на порталі</Link></div>
        </div>
        <div className="card p-6 sm:p-10">
          <p className="eyebrow mb-2 flex items-center gap-2"><Mail size={14} /> Напишіть нам</p>
          <h2 className="display mb-6 text-2xl">Питання, пропозиції, помилки в матеріалах, співпраця</h2>
          <ContactForm defaults={{ name: user?.nick, email: user?.email }} />
        </div>
      </section>
    </>
  );
}
