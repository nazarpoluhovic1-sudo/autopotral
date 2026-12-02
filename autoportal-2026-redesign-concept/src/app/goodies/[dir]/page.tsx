import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getKv } from "@/lib/data";
import { PageHero, Alert } from "@/components/ui";
import { MapPin } from "@/components/icons";

export const dynamic = "force-dynamic";
const TITLES: Record<string, [string, string]> = {
  service: ["СТО", "Довідник станцій технічного обслуговування за містами."],
  schools: ["Автошколи", "Довідник автошкіл за містами."],
  taxi: ["Таксі", "Довідник служб таксі за містами."],
  autoclubs: ["Автоклуби", "Довідник автоклубів за містами."],
  rents: ["Прокат авто", "Компанії з прокату автомобілів за містами."],
  demounts: ["Розбирання", "Автозапчастини та розбирання за містами."],
};
type Props = { params: Promise<{ dir: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = TITLES[(await params).dir];
  return t ? { title: t[0], description: t[1], alternates: { canonical: `/goodies/${(await params).dir}.html` } } : { title: "Довідник" };
}

export default async function Dir({ params }: Props) {
  const { dir } = await params;
  const t = TITLES[dir];
  if (!t) notFound();
  const dirs = await getKv<Record<string, string[]>>("dirs", {});
  const rows = (dirs[dir] ?? []).map((s) => { const m = s.match(/^(.*?)\s+(\d+)$/); return { city: m ? m[1] : s, n: m ? Number(m[2]) : 0 }; });
  const total = rows.reduce((a, b) => a + b.n, 0);
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <>
      <PageHero eyebrow="Довідник" title={<>{t[0]} <span className="text-white/40">· {total}</span></>} sub="Довідник з архіву АвтоПорталу — дані 2010-х, актуальність контактів перевіряйте перед візитом." crumbs={[{ href: "/goodies.html", label: "Корисне" }, { label: t[0] }]} />
      <section className="wrap py-12">
        <div className="mb-6"><Alert>Показано кількість компаній за містами з архівної бази. Контакти конкретних компаній не збережено в архіві.</Alert></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => (
            <div key={r.city} className="card p-5"><div className="flex items-center justify-between gap-3"><p className="flex items-center gap-2 font-extrabold"><MapPin size={16} className="text-ember" /> {r.city}</p><span className="text-sm font-bold text-muted">{r.n}</span></div><div className="mt-3 h-1.5 rounded-full bg-paper-2"><div className="h-full rounded-full bg-ember" style={{ width: `${(r.n / max) * 100}%` }} /></div></div>
          ))}
        </div>
      </section>
    </>
  );
}
