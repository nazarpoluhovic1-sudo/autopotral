import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGlossary } from "@/lib/data";
import { PageHero, Prose } from "@/components/ui";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getGlossary(Number((await params).id));
  return { title: g ? `${g.term} — глосарій` : "Термін" };
}

export default async function Term({ params }: Props) {
  const g = await getGlossary(Number((await params).id));
  if (!g) notFound();
  return (
    <>
      <PageHero eyebrow="Глосарій" title={g.term} sub={g.full} crumbs={[{ href: "/goodies.html", label: "Корисне" }, { href: "/goodies/glossary.html", label: "Глосарій" }, { label: g.term }]} />
      <section className="wrap py-12"><div className="card mx-auto max-w-3xl p-7 sm:p-12"><Prose html={g.html} /><Link href="/goodies/glossary.html" className="btn btn-outline mt-8">← Усі терміни</Link></div></section>
    </>
  );
}
