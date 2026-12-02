import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { favoriteSlugs, getBrands, getModelCards, listReviews } from "@/lib/data";
import { ModelCard, ReviewCard } from "@/components/cards";
import { Empty, PageHero, Tabs } from "@/components/ui";
import { PasswordForm, ProfileForm } from "@/components/forms";
import { DeleteReview } from "@/components/delete-review";
import { logoutAction } from "@/app/actions";
import { dateUa, first } from "@/lib/format";
import { LogOut } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Особистий кабінет", robots: { index: false } };

export default async function Cabinet({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getUser();
  if (!user) redirect("/login.html?next=/cabinet");
  const tab = first((await searchParams).tab) ?? "profile";
  const [slugs, rev, brands] = await Promise.all([favoriteSlugs(user.id), listReviews({ userId: user.id, pageSize: 50 }), getBrands()]);
  const favs = tab === "favorites" ? await getModelCards(slugs) : [];
  const bmap = new Map(brands.map((b) => [b.slug, b.name]));
  return (
    <>
      <PageHero eyebrow="Особистий кабінет" title={<>Привіт, <span className="text-ember">{user.nick}</span></>} sub={`На порталі з ${dateUa(user.createdAt)} · ${user.email}`} crumbs={[{ label: "Кабінет" }]}
        aside={<form action={logoutAction}><button className="btn btn-outline"><LogOut size={18} /> Вийти</button></form>} />
      <section className="wrap py-10">
        <Tabs items={[{ href: "/cabinet", label: "Профіль", on: tab === "profile" }, { href: "/cabinet?tab=favorites", label: "Обрані авто", count: slugs.length, on: tab === "favorites" }, { href: "/cabinet?tab=reviews", label: "Мої відгуки", count: rev.total, on: tab === "reviews" }]} />
        <div className="mt-8">
          {tab === "profile" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-7 sm:p-9"><h2 className="display mb-6 text-xl">Дані профілю</h2><ProfileForm user={user} /></div>
              <div className="card p-7 sm:p-9"><h2 className="display mb-6 text-xl">Безпека</h2><PasswordForm /></div>
            </div>
          )}
          {tab === "favorites" && (favs.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{favs.map((m) => (<ModelCard key={m.slug} m={m} brand={bmap.get(m.brandSlug)} fav />))}</div> : <Empty title="Обраних авто ще немає" text="Натискайте серце на картках авто, щоб зберегти їх тут." action={<Link href="/catalogue/newcars/selection.html" className="btn btn-primary">Відкрити каталог</Link>} />)}
          {tab === "reviews" && (rev.rows.length ? <div className="mx-auto grid max-w-3xl gap-5">{rev.rows.map(({ r, modelTitle, modelPhoto }) => (<div key={r.id} className="relative"><ReviewCard r={r} car={modelTitle} carHref={`/newcars/${r.modelSlug}/comments.html`} photo={modelPhoto} /><DeleteReview id={r.id} /></div>))}</div> : <Empty title="Ви ще не залишали відгуків" text="Відкрийте сторінку моделі, яку знаєте, і поділіться досвідом." action={<Link href="/catalogue/comments.html" className="btn btn-primary">До відгуків</Link>} />)}
        </div>
      </section>
    </>
  );
}
