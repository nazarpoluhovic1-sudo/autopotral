import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getModel } from "@/lib/data";
import { Breadcrumbs } from "@/components/ui";
import { Gallery } from "@/components/gallery";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getModel((await params).slug);
  return { title: m ? `Фото ${m.title}` : "Фото", description: m ? `Фотогалерея ${m.title}: екстер’єр, інтер’єр, деталі.` : undefined };
}

export default async function Foto({ params }: Props) {
  const { slug } = await params;
  const m = await getModel(slug);
  if (!m) notFound();
  return (
    <div className="wrap py-8">
      <Breadcrumbs items={[{ href: "/newcars.html", label: "Каталог" }, { href: `/newcars/${slug}.html`, label: m.title }, { label: "Фото" }]} />
      <h1 className="display mt-6 text-[clamp(1.7rem,3.6vw,2.6rem)]">Фото {m.title}</h1>
      <p className="mb-8 mt-2 text-muted">{m.photoCount || m.photos.length} фото · екстер’єр, інтер’єр і деталі</p>
      <div className="mx-auto max-w-5xl"><Gallery photos={m.photos} alt={m.title} total={m.photoCount} /></div>
      <div className="mt-10 columns-2 gap-3 sm:columns-3 lg:columns-4 [&>*]:mb-3">
        {m.photos.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p} src={p.replace("/lg.webp", "/md.webp")} alt={`${m.title} — ${i + 1}`} loading="lazy" className="w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
