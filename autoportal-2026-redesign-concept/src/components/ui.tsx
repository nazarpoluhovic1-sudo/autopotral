import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star, Search } from "@/components/icons";
import { toQuery } from "@/lib/format";
import { getUser } from "@/lib/auth";
import { favoriteSlugs } from "@/lib/data";
export { Alert } from "@/components/alert";

export async function getFavSet() {
  const u = await getUser();
  return new Set(u ? await favoriteSlugs(u.id) : []);
}

export function Breadcrumbs({ items, dark }: { items: { href?: string; label: string }[]; dark?: boolean }) {
  return (
    <nav aria-label="Навігація" className={`text-[0.8rem] font-semibold ${dark ? "text-white/55" : "text-muted"}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link href="/" className="hover:text-ember">Головна</Link></li>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronRight size={13} className="opacity-60" />
            {it.href ? <Link href={it.href} className="hover:text-ember">{it.label}</Link> : <span aria-current="page" className={dark ? "text-white" : "text-ink"}>{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Dark, editorial page header used on inner pages. */
export function PageHero({
  title,
  sub,
  eyebrow,
  crumbs,
  children,
  aside,
}: {
  title: ReactNode;
  sub?: ReactNode;
  eyebrow?: string;
  crumbs?: { href?: string; label: string }[];
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="noise relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute -left-32 -top-32 size-[420px] rounded-full bg-ember/25 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 size-[380px] rounded-full bg-sky/20 blur-[120px]" />
      <div className="wrap relative py-10 sm:py-14">
        {crumbs && <Breadcrumbs items={crumbs} dark />}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
            <h1 className="display fade-up text-[clamp(1.9rem,4.4vw,3.4rem)]">{title}</h1>
            {sub && <p className="fade-up mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-white/65" style={{ "--d": 1 } as React.CSSProperties}>{sub}</p>}
          </div>
          {aside}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHead({ kicker, title, href, cta = "Дивитись усі", dark }: { kicker?: string; title: string; href?: string; cta?: string; dark?: boolean }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {kicker && <p className="eyebrow mb-2">{kicker}</p>}
        <h2 className={`display text-[clamp(1.55rem,3vw,2.3rem)] ${dark ? "text-white" : ""}`}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className={`btn btn-sm shrink-0 ${dark ? "btn-ghost" : "btn-outline"}`}>
          {cta} <ArrowRight size={16} className="arrow" />
        </Link>
      )}
    </div>
  );
}

export function Pagination({ page, pages, base, params }: { page: number; pages: number; base: string; params?: Record<string, string | number | undefined | null> }) {
  if (pages <= 1) return null;
  const href = (p: number) => toQuery(base, { ...params, page: p > 1 ? p : undefined });
  const set = new Set<number>([1, pages, page, page - 1, page + 1, page - 2, page + 2]);
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return (
    <nav aria-label="Сторінки" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      <Link href={href(Math.max(1, page - 1))} aria-label="Попередня сторінка" aria-disabled={page === 1} className={`grid size-11 place-items-center rounded-full border border-line bg-white transition hover:border-ink ${page === 1 ? "pointer-events-none opacity-40" : ""}`}>
        <ChevronLeft size={18} />
      </Link>
      {out.map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} className="px-1 text-muted">…</span>
        ) : (
          <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined} className={`grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-bold transition ${n === page ? "bg-ink text-white" : "border border-line bg-white hover:border-ink"}`}>
            {n}
          </Link>
        ),
      )}
      <Link href={href(Math.min(pages, page + 1))} aria-label="Наступна сторінка" aria-disabled={page === pages} className={`grid size-11 place-items-center rounded-full border border-line bg-white transition hover:border-ink ${page === pages ? "pointer-events-none opacity-40" : ""}`}>
        <ChevronRight size={18} />
      </Link>
    </nav>
  );
}

export function Stars({ value, size = 15 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" role="img" aria-label={`Оцінка ${value.toFixed(1)} з 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={value >= i - 0.25 ? "currentColor" : "none"} className={value >= i - 0.25 ? "" : "text-line"} />
      ))}
    </span>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card grid place-items-center px-6 py-16 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-paper text-ember"><Search size={26} /></div>
      <h3 className="display text-xl">{title}</h3>
      {text && <p className="mt-2 max-w-md text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Prose({ html }: { html: string }) {
  return <div className="prose-ap" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}

export function Tabs({ items }: { items: { href: string; label: string; count?: number | string; on?: boolean }[] }) {
  return (
    <div className="hide-scroll -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {items.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined} className={`chip ${t.on ? "is-on" : ""}`}>
          {t.label}
          {t.count !== undefined && <span className={`rounded-full px-1.5 text-xs ${t.on ? "bg-white/20" : "bg-paper-2 text-muted"}`}>{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}
