import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/data";
import { PageHero, Prose } from "@/components/ui";

export async function staticMeta(slug: string, canonical: string): Promise<Metadata> {
  const p = await getPage(slug);
  return { title: p?.title ?? "Сторінка", description: p?.sub || undefined, alternates: { canonical } };
}

export async function StaticPage({ slug, eyebrow = "Інформація", wide }: { slug: string; eyebrow?: string; wide?: boolean }) {
  const p = await getPage(slug);
  if (!p) notFound();
  return (
    <>
      <PageHero eyebrow={eyebrow} title={p.title} sub={p.sub} crumbs={[{ label: p.title }]} />
      <section className="wrap py-12">
        <div className={`card mx-auto p-6 sm:p-12 ${wide ? "max-w-5xl" : "max-w-3xl"}`}><Prose html={p.html} /></div>
      </section>
    </>
  );
}
