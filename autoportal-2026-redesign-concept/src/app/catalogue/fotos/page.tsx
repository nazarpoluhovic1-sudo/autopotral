import type { Metadata } from "next";
import Link from "next/link";
import { photoGalleryModels } from "@/lib/data";
import { PageHero, Pagination } from "@/components/ui";
import { Camera } from "@/components/icons";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Фотогалерея автомобілів", description: "Моделі каталогу з найповнішими фотогалереями — екстер’єр, інтер’єр і деталі.", alternates: { canonical: "/catalogue/fotos.html" } };

export default async function Fotos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  const res = await photoGalleryModels(page, 24);
  return (
    <>
      <PageHero eyebrow="Каталог" title="Фотогалерея" sub="Моделі каталогу з найповнішими фотогалереями — екстер’єр, інтер’єр і деталі." crumbs={[{ href: "/newcars.html", label: "Каталог" }, { label: "Фотогалерея" }]} />
      <section className="wrap py-10">
        <div className="columns-2 gap-4 md:columns-3 xl:columns-4 [&>*]:mb-4">
          {res.rows.map((m, i) => (
            <Link key={m.slug} href={`/newcars/${m.slug}/foto.html`} className="zoom group relative block break-inside-avoid overflow-hidden rounded-3xl bg-paper-2 lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.photos[0].replace("/lg.webp", "/md.webp")} alt={m.title} loading={i < 4 ? "eager" : "lazy"} className={`w-full object-cover ${i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-white"><p className="font-extrabold leading-tight">{m.title}</p><span className="badge shrink-0"><Camera size={12} /> {m.photoCount}</span></div>
            </Link>
          ))}
        </div>
        <Pagination page={page} pages={res.pages} base="/catalogue/fotos.html" />
      </section>
    </>
  );
}
