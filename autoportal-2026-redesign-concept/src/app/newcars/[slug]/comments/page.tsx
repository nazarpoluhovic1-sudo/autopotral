import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getModel, listReviews, reviewStats } from "@/lib/data";
import { getUser } from "@/lib/auth";
import { Breadcrumbs, Empty, Pagination, Stars } from "@/components/ui";
import { ReviewCard } from "@/components/cards";
import { ReviewForm } from "@/components/forms";
import { first, nf, plural } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getModel((await params).slug);
  return { title: m ? `Відгуки власників ${m.title}` : "Відгуки", description: m ? `Відгуки власників ${m.title}: оцінки, плюси й мінуси, досвід експлуатації.` : undefined };
}

export default async function ModelComments({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  const m = await getModel(slug);
  if (!m) notFound();
  const [res, stats, user] = await Promise.all([listReviews({ modelSlug: slug, page, pageSize: 8 }), reviewStats(slug), getUser()]);
  const total = Math.max(res.total, 0);
  return (
    <div className="wrap py-8">
      <Breadcrumbs items={[{ href: "/newcars.html", label: "Каталог" }, { href: `/newcars/${slug}.html`, label: m.title }, { label: "Відгуки" }]} />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="display text-[clamp(1.7rem,3.6vw,2.6rem)]">Відгуки власників {m.title}</h1>
          <p className="mt-2 text-muted">{nf(total)} {plural(total, "відгук", "відгуки", "відгуків")}{stats.count < (m.reviewCount || 0) ? ` · показано ${nf(stats.count)} з архіву` : ""}</p>
          <div className="mt-8 space-y-5">
            {res.rows.length ? res.rows.map(({ r }) => (<ReviewCard key={r.id} r={r} />)) : <Empty title="Відгуків ще немає" text="Станьте першим, хто поділиться досвідом." />}
          </div>
          <Pagination page={page} pages={res.pages} base={`/newcars/${slug}/comments.html`} />
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {m.photos[0] && (
            <Link href={`/newcars/${slug}.html`} className="card lift group block overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.photos[0].replace("/lg.webp", "/md.webp")} alt={m.title} className="aspect-[16/10] w-full object-cover" />
              <p className="p-5 font-extrabold group-hover:text-ember">{m.title} →</p>
            </Link>
          )}
          {stats.avg && (
            <div className="card p-6">
              <div className="flex items-center gap-4"><p className="display text-5xl">{stats.avg.toFixed(1).replace(".", ",")}</p><div><Stars value={stats.avg} size={18} /><p className="mt-1 text-xs font-semibold text-muted">середня оцінка</p></div></div>
              <ul className="mt-5 space-y-3">
                {stats.byKey.map((k) => (
                  <li key={k.key}><div className="mb-1 flex justify-between text-sm font-bold"><span>{k.key}</span><span>{k.avg.toFixed(1).replace(".", ",")}</span></div><div className="h-2 rounded-full bg-paper-2"><div className="h-full rounded-full bg-ember transition-all duration-1000" style={{ width: `${(k.avg / 5) * 100}%` }} /></div></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
      <section id="review-form" className="card mt-12 scroll-mt-28 p-6 sm:p-9">
        <p className="eyebrow mb-2">Ваш досвід</p>
        <h2 className="display mb-6 text-2xl">Залишити відгук про {m.name}</h2>
        <ReviewForm model={slug} nick={user?.nick} />
      </section>
    </div>
  );
}
