"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Heart, Menu, Search, UserRound, X, LogOut, Scale, Images, Trophy, SlidersHorizontal, Calculator, MessagesSquare } from "@/components/icons";
import { Logo } from "@/components/icons";
import { CompareHeaderLink } from "@/components/compare";
import { logoutAction } from "@/app/actions";
import { catalogHref } from "@/lib/format";

type B = { slug: string; name: string; logo: string | null };
type U = { nick: string } | null;

const NAV = [
  { href: "/news.html", label: "Новини", match: "/news" },
  { href: "/articles/", label: "Статті", match: "/articles|/pubs" },
  { href: "/test-drives.html", label: "Тест-драйви", match: "/test-drives|/test-drives/" },
  { href: "/videos.html", label: "Відео", match: "/videos" },
  { href: "/goodies.html", label: "Корисне", match: "/goodies|/rating" },
  { href: "/catalogue/comments.html", label: "Відгуки", match: "/catalogue/comments" },
];

const BODIES = ["кросовер", "седан", "хетчбек", "універсал", "позашляховик", "мінівен", "купе", "пікап"];

function active(path: string, match: string) {
  return match.split("|").some((m) => path === m || path.startsWith(m + "/") || path.startsWith(m));
}

export function Header({ brands, user }: { brands: B[]; user: U }) {
  const path = usePathname();
  const router = useRouter();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    setMega(false);
    setMobile(false);
    setSearch(false);
    setMenu(false);
  }, [path]);

  useEffect(() => {
    document.body.style.overflow = mobile || search ? "hidden" : "";
    if (search) setTimeout(() => searchRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearch(false);
        setMobile(false);
        setMega(false);
      }
      if (e.key === "/" && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobile, search]);

  const openMega = () => {
    if (closeT.current) clearTimeout(closeT.current);
    setMega(true);
  };
  const closeMega = () => {
    closeT.current = setTimeout(() => setMega(false), 120);
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-paper/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-paper"}`}>
        <div className="wrap flex h-[68px] items-center gap-2 lg:gap-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Autoportal.ua — на головну">
            <Logo />
            <span className="display text-[1.05rem] leading-none">
              autoportal<span className="text-ember">.ua</span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Головне меню">
            <div onMouseEnter={openMega} onMouseLeave={closeMega} className="relative">
              <button
                type="button"
                aria-expanded={mega}
                onClick={() => setMega((v) => !v)}
                className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition ${mega || path.startsWith("/newcars") || path.startsWith("/catalogue/newcars") ? "bg-ink text-white" : "hover:bg-black/5"}`}
              >
                Каталог <ChevronDown size={16} className={`transition-transform duration-300 ${mega ? "rotate-180" : ""}`} />
              </button>
            </div>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`relative flex h-10 items-center rounded-full px-3.5 text-sm font-bold transition hover:bg-black/5 ${active(path, n.match) ? "text-ember" : ""}`}>
                {n.label}
                {active(path, n.match) && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-ember" />}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setSearch(true)} className="flex h-11 items-center gap-2 rounded-full px-3 transition hover:bg-black/5 md:border md:border-line md:bg-white md:pl-4 md:pr-3" aria-label="Пошук">
              <Search size={19} />
              <span className="hidden text-sm font-semibold text-muted md:inline">Пошук авто, новин…</span>
              <kbd className="ml-4 hidden rounded-md border border-line px-1.5 text-xs font-bold text-muted xl:inline">/</kbd>
            </button>
            <div className="hidden sm:block">
              <CompareHeaderLink />
            </div>
            {user ? (
              <div className="relative">
                <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} className="flex h-11 items-center gap-2 rounded-full bg-ink pl-1.5 pr-4 text-sm font-bold text-white transition hover:bg-ink-3">
                  <span className="grid size-8 place-items-center rounded-full bg-ember text-sm font-extrabold uppercase">{user.nick[0]}</span>
                  <span className="hidden max-w-[110px] truncate sm:inline">{user.nick}</span>
                </button>
                {menu && (
                  <div className="pop absolute right-0 top-[calc(100%+8px)] w-60 rounded-3xl border border-line bg-white p-2 shadow-lift">
                    <Link href="/cabinet" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold hover:bg-paper"><UserRound size={18} /> Особистий кабінет</Link>
                    <Link href="/cabinet?tab=favorites" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold hover:bg-paper"><Heart size={18} /> Обрані авто</Link>
                    <Link href="/cabinet?tab=reviews" className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold hover:bg-paper"><MessagesSquare size={18} /> Мої відгуки</Link>
                    <form action={logoutAction}>
                      <button className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-bold text-ember-600 hover:bg-ember-50"><LogOut size={18} /> Вийти</button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login.html" className="btn btn-dark btn-sm hidden sm:inline-flex">Увійти</Link>
                <Link href="/login.html" className="grid size-11 place-items-center rounded-full hover:bg-black/5 sm:hidden" aria-label="Увійти"><UserRound size={20} /></Link>
              </>
            )}
            <button type="button" onClick={() => setMobile(true)} className="grid size-11 place-items-center rounded-full hover:bg-black/5 lg:hidden" aria-label="Відкрити меню">
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div onMouseEnter={openMega} onMouseLeave={closeMega} className={`absolute inset-x-0 top-full hidden origin-top transition-all duration-300 ease-[var(--ease-out-expo)] lg:block ${mega ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}>
          <div className="wrap">
            <div className="grid grid-cols-[1.6fr_1fr_1fr] gap-8 rounded-[32px] border border-line bg-white p-8 shadow-lift">
              <div>
                <p className="eyebrow mb-4">Популярні марки</p>
                <div className="grid grid-cols-4 gap-2">
                  {brands.slice(0, 12).map((b) => (
                    <Link key={b.slug} href={`/newcars/${b.slug}.html`} className="group flex items-center gap-2.5 rounded-2xl p-2 transition hover:bg-paper">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {b.logo && <img src={b.logo} alt="" className="size-8 object-contain transition group-hover:scale-110" loading="lazy" />}
                      <span className="truncate text-sm font-bold">{b.name}</span>
                    </Link>
                  ))}
                </div>
                <Link href="/newcars.html" className="btn btn-ghost btn-sm mt-5">Усі марки <ArrowRight size={16} className="arrow" /></Link>
              </div>
              <div>
                <p className="eyebrow mb-4">Тип кузова</p>
                <div className="flex flex-wrap gap-2">
                  {BODIES.map((b) => (
                    <Link key={b} href={catalogHref({ body: b })} className="chip capitalize">{b}</Link>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <p className="eyebrow mb-3">Інструменти</p>
                {[
                  { h: "/catalogue/newcars/selection.html", l: "Підбір за параметрами", i: <SlidersHorizontal size={18} /> },
                  { h: "/catalogue/newcars/compare.html", l: "Порівняння авто", i: <Scale size={18} /> },
                  { h: "/catalogue/fotos.html", l: "Фотогалерея", i: <Images size={18} /> },
                  { h: "/rating.html", l: "Рейтинг продажів", i: <Trophy size={18} /> },
                  { h: "/goodies.html", l: "Калькулятори", i: <Calculator size={18} /> },
                ].map((x) => (
                  <Link key={x.h} href={x.h} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition hover:bg-paper hover:text-ember">
                    <span className="grid size-8 place-items-center rounded-xl bg-paper text-ember">{x.i}</span>
                    {x.l}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search dialog */}
      {search && (
        <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Пошук">
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" style={{ animation: "fade-in .2s both" }} onClick={() => setSearch(false)} />
          <div className="pop relative mx-auto mt-[8vh] w-[min(680px,calc(100%-24px))] rounded-[32px] bg-white p-3 shadow-lift">
            <form onSubmit={submit} className="flex items-center gap-2">
              <Search size={22} className="ml-4 text-muted" />
              <input ref={searchRef} name="q" type="search" autoComplete="off" placeholder="Марка, модель, стаття, термін…" className="h-14 flex-1 bg-transparent text-lg font-semibold outline-none placeholder:text-muted/70" />
              <button className="btn btn-primary">Знайти</button>
              <button type="button" onClick={() => setSearch(false)} className="grid size-11 place-items-center rounded-full hover:bg-paper" aria-label="Закрити"><X size={20} /></button>
            </form>
            <div className="mt-2 border-t border-line p-4">
              <p className="label">Часті запити</p>
              <div className="flex flex-wrap gap-2">
                {["Toyota", "BMW", "кросовер", "електро", "Renault Duster", "тест-драйв"].map((q) => (
                  <Link key={q} href={`/search?q=${encodeURIComponent(q)}`} className="chip">{q}</Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sheet */}
      <div className={`fixed inset-0 z-[80] lg:hidden ${mobile ? "" : "pointer-events-none"}`} aria-hidden={!mobile}>
        <div className={`absolute inset-0 bg-ink/50 backdrop-blur-sm transition-opacity duration-300 ${mobile ? "opacity-100" : "opacity-0"}`} onClick={() => setMobile(false)} />
        <aside className={`absolute right-0 top-0 flex h-full w-[min(380px,92vw)] flex-col rounded-l-[32px] bg-ink text-white shadow-lift transition-transform duration-500 ease-[var(--ease-out-expo)] ${mobile ? "translate-x-0" : "translate-x-full"}`}>
          <div className="flex items-center justify-between p-5">
            <span className="flex items-center gap-2.5"><Logo size={30} /><span className="display text-base">autoportal<span className="text-ember">.ua</span></span></span>
            <button onClick={() => setMobile(false)} className="grid size-11 place-items-center rounded-full bg-white/10" aria-label="Закрити меню"><X size={22} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-6">
            {[{ href: "/newcars.html", label: "Каталог — усі марки" }, { href: "/catalogue/newcars/selection.html", label: "Підбір авто" }, { href: "/catalogue/newcars/compare.html", label: "Порівняння" }, ...NAV, { href: "/catalogue/automarkets.html", label: "Автосалони" }, { href: "/forum.html", label: "Форум" }].map((n, i) => (
              <Link key={n.href} href={n.href} style={{ transitionDelay: mobile ? `${i * 35}ms` : "0ms" }} className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-bold transition-all duration-500 hover:bg-white/5 ${mobile ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}`}>
                {n.label} <ArrowRight size={18} className="text-white/40" />
              </Link>
            ))}
          </div>
          <div className="space-y-2 border-t border-white/10 p-5">
            {user ? (
              <Link href="/cabinet" className="btn btn-primary w-full">Кабінет · {user.nick}</Link>
            ) : (
              <>
                <Link href="/login.html" className="btn btn-primary w-full">Увійти</Link>
                <Link href="/registration.html" className="btn btn-outline w-full">Створити акаунт</Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
