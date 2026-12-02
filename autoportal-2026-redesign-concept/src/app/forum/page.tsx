import type { Metadata } from "next";
import Link from "next/link";
import { getKv } from "@/lib/data";
import { PageHero, Alert } from "@/components/ui";
import { MessagesSquare } from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Форум автолюбителів", description: "Архів обговорень і читацьких нотаток.", alternates: { canonical: "/forum.html" } };

export default async function Forum() {
  const raw = await getKv<{ id: number; title: string; text: string }[]>("forum", []);
  const seen = new Set<number>();
  const cats = raw.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  return (
    <>
      <PageHero eyebrow="Спільнота" title="Форум автолюбителів" sub="Архів обговорень і читацьких нотаток. Нові теми й відповіді — в роботі; а поки діліться досвідом у відгуках власників." crumbs={[{ label: "Форум" }]} />
      <section className="wrap py-12">
        <div className="mb-6"><Alert>Форум працює в режимі архіву (лише читання). Поділитися досвідом можна <Link href="/catalogue/comments.html" className="underline">у відгуках власників</Link> або написати нам через <Link href="/contacts.html" className="underline">контакти</Link>.</Alert></div>
        <div className="grid gap-4 md:grid-cols-2">
          {cats.map((c) => {
            const topics = c.text.match(/(\d+)\s+тем/);
            const desc = c.text.replace(c.title, "").replace(/\d+\s+тем\w*/, "").trim();
            return (
              <div key={c.id} className="card flex gap-4 p-6"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-paper text-ember"><MessagesSquare size={22} /></span><div className="min-w-0"><p className="display text-lg">{c.title}</p>{desc && <p className="mt-1 line-clamp-3 text-sm text-muted">{desc}</p>}{topics && <p className="mt-3 text-xs font-bold uppercase tracking-wider text-ember">{topics[1]} тем</p>}</div></div>
            );
          })}
        </div>
      </section>
    </>
  );
}
