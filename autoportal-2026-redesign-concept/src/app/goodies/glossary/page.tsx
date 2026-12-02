import type { Metadata } from "next";
import Link from "next/link";
import { listGlossary } from "@/lib/data";
import { PageHero } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Глосарій автомобільних термінів", description: "Технології, системи та абревіатури зі світу авто — простими словами.", alternates: { canonical: "/goodies/glossary.html" } };

export default async function Glossary() {
  const items = await listGlossary();
  const groups = new Map<string, typeof items>();
  for (const it of items) {
    const ch = it.term[0].toUpperCase();
    const k = /\d/.test(ch) ? "0..9" : ch;
    groups.set(k, [...(groups.get(k) ?? []), it]);
  }
  const keys = [...groups.keys()].sort((a, b) => (a === "0..9" ? -1 : b === "0..9" ? 1 : a.localeCompare(b, "uk")));
  return (
    <>
      <PageHero eyebrow="Довідник" title={<>Глосарій <span className="text-white/40">· {items.length}</span></>} sub="Технології, системи та абревіатури зі світу авто — простими словами." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: "Глосарій" }]}>
        <div className="flex flex-wrap gap-1.5">{keys.map((k) => (<a key={k} href={`#g-${k}`} className="grid h-9 min-w-9 place-items-center rounded-full bg-white/10 px-2 text-sm font-bold transition hover:bg-ember">{k}</a>))}</div>
      </PageHero>
      <section className="wrap grid gap-5 py-12 md:grid-cols-2">
        {keys.map((k) => (
          <div key={k} id={`g-${k}`} className="card scroll-mt-28 p-7">
            <p className="display mb-4 text-3xl text-ember">{k}</p>
            <ul className="space-y-1">{groups.get(k)!.map((g) => (<li key={g.id}><Link href={`/goodies/glossary/${g.id}.html`} className="group flex items-baseline justify-between gap-3 rounded-xl px-3 py-2 font-bold transition hover:bg-paper"><span className="group-hover:text-ember">{g.term}</span>{g.full && <span className="text-xs font-semibold text-muted">{g.full}</span>}</Link></li>))}</ul>
          </div>
        ))}
      </section>
    </>
  );
}
