import Link from "next/link";
import { ArrowRight, Linkedin, Send, Youtube, Mail, MapPin, Logo } from "@/components/icons";

const COLS: { t: string; l: [string, string][] }[] = [
  {
    t: "Каталог",
    l: [
      ["/newcars.html", "Усі марки"],
      ["/catalogue/newcars/selection.html", "Підбір авто"],
      ["/catalogue/newcars/compare.html", "Порівняння"],
      ["/catalogue/fotos.html", "Фотогалерея"],
      ["/catalogue/comments.html", "Відгуки власників"],
      ["/rating.html", "Рейтинг продажів"],
    ],
  },
  {
    t: "Контент",
    l: [
      ["/news.html", "Автоновини"],
      ["/articles/", "Статті"],
      ["/pubs/", "Публікації"],
      ["/articles/avtosovety/", "Поради покупцям"],
      ["/test-drives.html", "Тест-драйви"],
      ["/videos.html", "Відеоогляди"],
      ["/forum.html", "Форум"],
    ],
  },
  {
    t: "Інструменти",
    l: [
      ["/goodies/pdd.html", "Тест ПДР"],
      ["/goodies/glossary.html", "Глосарій"],
      ["/goodies/customs.html", "Розмитнення"],
      ["/goodies/credit.html", "Автокредит"],
      ["/goodies/registration_costs.html", "Витрати на реєстрацію"],
    ],
  },
  {
    t: "Сервіси",
    l: [
      ["/catalogue/automarkets.html", "Автосалони"],
      ["/goodies/service.html", "Каталог СТО"],
      ["/goodies/schools.html", "Автошколи"],
      ["/goodies/rents.html", "Прокат авто"],
      ["/goodies/taxi.html", "Таксі"],
      ["/goodies/autoclubs.html", "Автоклуби"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="noise relative mt-24 overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-ember/20 blur-[120px]" />
      <div className="wrap relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2.7fr]">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <Logo size={40} />
              <span className="display text-xl">autoportal<span className="text-ember">.ua</span></span>
            </Link>
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/60">
              Український інформаційний автопортал із 2007 року. Каталог моделей, статті та відеоогляди, відгуки власників, інструменти й калькулятори — щоб обрати авто свідомо.
            </p>
            <div className="mt-6 flex gap-2">
              {[
                { h: "https://t.me/autoportalu", i: <Send size={18} />, l: "Telegram" },
                { h: "https://www.youtube.com/@autoportalua", i: <Youtube size={18} />, l: "YouTube" },
                { h: "https://www.linkedin.com/company/141153900", i: <Linkedin size={18} />, l: "LinkedIn" },
              ].map((s) => (
                <a key={s.h} href={s.h} target="_blank" rel="noopener noreferrer" aria-label={s.l} className="grid size-11 place-items-center rounded-full bg-white/8 transition hover:-translate-y-0.5 hover:bg-ember">
                  {s.i}
                </a>
              ))}
            </div>
            <div className="mt-8 space-y-2 text-sm text-white/60">
              <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-ember" /> 03066, Київ, Охтирський провулок, 7, корпус 1Е</p>
              <Link href="/contacts.html" className="flex items-center gap-2 transition hover:text-white"><Mail size={16} className="text-ember" /> Написати редакції</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.t}>
                <p className="eyebrow mb-4 !text-white/40">{c.t}</p>
                <ul className="space-y-2.5">
                  {c.l.map(([h, l]) => (
                    <li key={h + l}>
                      <Link href={h} className="text-sm font-semibold text-white/80 transition hover:text-ember">{l}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 rounded-3xl bg-white/5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="display text-lg">Головне про авто — у Telegram</p>
            <p className="text-sm text-white/60">Новини ринку, тест-драйви й поради — коротко, кілька разів на день.</p>
          </div>
          <a href="https://t.me/autoportalu" target="_blank" rel="noopener noreferrer" className="btn btn-primary">Підписатися <ArrowRight size={18} className="arrow" /></a>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© 2007–2026 Autoportal.ua · Усі матеріали захищені законом про авторське право</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 font-semibold" aria-label="Правові документи">
            <Link href="/about.html" className="hover:text-white">Про проєкт</Link>
            <Link href="/legal.html" className="hover:text-white">Договір оферти</Link>
            <Link href="/content_terms.html" className="hover:text-white">Використання матеріалів</Link>
            <Link href="/privacy.html" className="hover:text-white">Конфіденційність</Link>
            <Link href="/commercial.html" className="hover:text-white">Реклама</Link>
            <Link href="/contacts.html" className="hover:text-white">Контакти</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
