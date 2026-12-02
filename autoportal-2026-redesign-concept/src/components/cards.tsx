import Link from "next/link";
import { Eye, Fuel, Gauge, MessagesSquare, Camera, Play, Clock, Zap } from "@/components/icons";
import { CompareButton } from "@/components/compare";
import { FavButton } from "@/components/fav-button";
import { dateUa, fuelLabel, modelHref, nf, plural, priceRange, cap } from "@/lib/format";
import type { ModelCard as MC, PostCard as PC, Video } from "@/lib/data";
import { Stars } from "@/components/ui";

type Props = { m: MC; brand?: string; fav?: boolean; variant?: "grid" | "list"; priority?: boolean };

export function ModelCard({ m, brand, fav = false, variant = "grid", priority }: Props) {
  const img = m.photos?.[0];
  const img2 = m.photos?.[1];
  const price = priceRange(m.priceMin, m.priceMax);
  const specs = [m.body && cap(m.body), m.fuels?.[0] && fuelLabel(m.fuels[0]), m.powerMax ? `${m.powerMax} к.с.` : null].filter(Boolean) as string[];
  const list = variant === "list";
  return (
    <article className={`card lift group relative overflow-hidden ${list ? "md:grid md:grid-cols-[minmax(260px,38%)_1fr]" : "flex flex-col"}`}>
      <Link href={modelHref(m.slug)} className="absolute inset-0 z-[1]" aria-label={m.title} />
      <div className={`zoom relative overflow-hidden bg-paper-2 ${list ? "aspect-[16/10] md:aspect-auto md:min-h-[210px]" : "aspect-[4/3]"}`}>
        {img ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.replace("/lg.webp", "/md.webp")} alt={m.title} loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover" />
            {img2 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img2.replace("/lg.webp", "/md.webp")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            )}
          </>
        ) : (
          <div className="grid h-full place-items-center text-muted"><Camera size={32} /></div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {m.status === "Анонс" && <span className="badge badge-ember">Анонс</span>}
          {m.status === "Випускається" && <span className="badge badge-moss">У продажу</span>}
          {m.status === "Знято з виробництва" && <span className="badge">Архів</span>}
        </div>
        <div className="absolute right-3 top-3 z-[2] flex flex-col gap-2">
          <FavButton slug={m.slug} initial={fav} />
          <CompareButton item={{ slug: m.slug, title: m.title, img: img ? img.replace("/lg.webp", "/md.webp") : null }} />
        </div>
        {brand && <span className="absolute bottom-3 left-3 text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-white/90">{brand}</span>}
        {m.photoCount > 1 && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 text-[0.72rem] font-bold text-white/90"><Camera size={13} /> {m.photoCount}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="display text-[1.08rem] leading-tight">{m.title}</h3>
        {specs.length > 0 && (
          <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.82rem] font-semibold text-muted">
            {m.body && <span>{cap(m.body)}</span>}
            {m.fuels?.[0] && <span className="flex items-center gap-1">{m.fuels[0].startsWith("Електро") ? <Zap size={14} /> : <Fuel size={14} />}{fuelLabel(m.fuels[0])}</span>}
            {m.powerMax ? <span className="flex items-center gap-1"><Gauge size={14} />{m.powerMax} к.с.</span> : null}
          </p>
        )}
        {list && m.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{m.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-wider text-muted">{m.priceMax && m.priceMax !== m.priceMin ? "Ціна" : "від"}</p>
            <p className="display text-[1.2rem] text-ember-600">{price ?? "Ціна уточнюється"}</p>
          </div>
          {m.reviewCount > 0 && (
            <span className="flex items-center gap-1 text-xs font-bold text-muted"><MessagesSquare size={14} /> {m.reviewCount}</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function PostCard({ p, variant = "card" }: { p: PC; variant?: "card" | "feature" | "row" }) {
  const img = p.img?.replace("/lg.webp", "/md.webp");
  if (variant === "row")
    return (
      <Link href={p.href} className="group flex items-center gap-4 rounded-2xl p-2 transition hover:bg-white">
        <div className="zoom relative size-20 shrink-0 overflow-hidden rounded-2xl bg-paper-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {img && <img src={img} alt="" loading="lazy" className="size-full object-cover" />}
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 text-[0.95rem] font-bold leading-snug transition group-hover:text-ember">{p.title}</p>
          <p className="mt-1 text-xs font-semibold text-muted">{dateUa(p.publishedAt)}</p>
        </div>
      </Link>
    );
  if (variant === "feature")
    return (
      <Link href={p.href} className="zoom group relative isolate flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[32px] bg-ink text-white lift">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.img && <img src={p.img} alt="" className="absolute inset-0 -z-10 size-full object-cover" fetchPriority="high" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        <div className="p-6 sm:p-9">
          <span className="badge badge-ember">{p.cat || "Тест-драйв"}</span>
          <h3 className="display mt-4 max-w-2xl text-[clamp(1.4rem,2.8vw,2.2rem)]">{p.title}</h3>
          {(p.excerpt || p.deck) && <p className="mt-3 line-clamp-2 max-w-2xl text-white/70">{p.deck || p.excerpt}</p>}
          <p className="mt-5 flex items-center gap-4 text-xs font-bold text-white/60">
            {p.author && <span>{p.author}</span>}
            <span>{dateUa(p.publishedAt)}</span>
            <span className="flex items-center gap-1"><Eye size={14} /> {nf(p.views)}</span>
          </p>
        </div>
      </Link>
    );
  return (
    <Link href={p.href} className="card lift group flex flex-col overflow-hidden">
      <div className="zoom relative aspect-[16/10] overflow-hidden bg-paper-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {img && <img src={img} alt={p.title} loading="lazy" className="size-full object-cover" />}
        {p.cat && <span className="badge absolute left-3 top-3">{p.cat}</span>}
        {p.readTime && <span className="badge absolute right-3 top-3"><Clock size={12} /> {p.readTime}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[1.05rem] font-extrabold leading-snug transition group-hover:text-ember">{p.title}</h3>
        {p.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.excerpt}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs font-bold text-muted">
          <span className="flex min-w-0 items-center gap-2">
            {p.avatar && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.avatar} alt="" className="size-6 rounded-full object-cover" loading="lazy" />}
            <span className="truncate">{p.author ?? dateUa(p.publishedAt)}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3">
            <span>{dateUa(p.publishedAt).replace(/ р\.$/, "")}</span>
            <span className="flex items-center gap-1"><Eye size={13} /> {nf(p.views)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export function VideoCard({ v }: { v: Video }) {
  return (
    <Link href={`/videos/${v.slug}.html`} className="card lift group flex flex-col overflow-hidden">
      <div className="zoom relative aspect-video overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {v.img && <img src={v.img} alt={v.title} loading="lazy" className="size-full object-cover" />}
        <div className="absolute inset-0 bg-black/20 transition group-hover:bg-black/5" />
        <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ember text-white shadow-lift transition duration-300 group-hover:scale-110"><Play size={22} fill="currentColor" /></span>
        {v.duration && <span className="badge absolute bottom-3 right-3">{v.duration}</span>}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 font-extrabold leading-snug transition group-hover:text-ember">{v.title}</h3>
        <p className="mt-1.5 text-xs font-semibold text-muted">{v.sub}{v.publishedAt ? ` · ${dateUa(v.publishedAt)}` : ""}</p>
      </div>
    </Link>
  );
}

export function ReviewCard({ r, car, carHref, photo }: { r: { author: string; createdAt: Date; trim: string; year: string; km: string; ratings: Record<string, number>; pros: string; cons: string; body: string }; car?: string | null; carHref?: string; photo?: string | null }) {
  const vals = Object.values(r.ratings);
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  return (
    <article className="card p-6">
      <header className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-ink text-base font-extrabold uppercase text-white">{r.author[0]}</span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold">{r.author}</p>
          <p className="text-xs font-semibold text-muted">
            {dateUa(r.createdAt)}
            {r.trim && ` · ${r.trim}`}
            {r.year && ` · ${r.year} р.`}
            {r.km && ` · ${r.km}`}
          </p>
        </div>
        {avg > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-paper px-3 py-1.5">
            <Stars value={avg} size={14} /> <b className="text-sm">{avg.toFixed(1).replace(".", ",")}</b>
          </div>
        )}
      </header>
      {car && carHref && (
        <Link href={carHref} className="mt-4 flex items-center gap-3 rounded-2xl bg-paper p-2 pr-4 text-sm font-bold transition hover:bg-paper-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo.replace("/lg.webp", "/sm.webp")} alt="" className="h-10 w-14 rounded-xl object-cover" loading="lazy" />}
          {car}
        </Link>
      )}
      {vals.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(r.ratings).map(([k, v]) => (
            <span key={k} className="rounded-full border border-line px-3 py-1 text-xs font-bold text-muted">{k}: <span className="text-ink">{v}/5</span></span>
          ))}
        </div>
      )}
      {(r.pros || r.cons) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {r.pros && <p className="rounded-2xl bg-emerald-50 p-3 text-sm"><b className="text-moss">Плюси:</b> {r.pros}</p>}
          {r.cons && <p className="rounded-2xl bg-red-50 p-3 text-sm"><b className="text-red-600">Мінуси:</b> {r.cons}</p>}
        </div>
      )}
      {r.body && <p className="mt-4 whitespace-pre-line leading-relaxed text-[#2b3040]">{r.body}</p>}
    </article>
  );
}

export const reviewsLabel = (n: number) => `${nf(n)} ${plural(n, "відгук", "відгуки", "відгуків")}`;
