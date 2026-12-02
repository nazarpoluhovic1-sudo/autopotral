import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVideo, listVideos } from "@/lib/data";
import { Breadcrumbs, SectionHead } from "@/components/ui";
import { VideoCard } from "@/components/cards";
import { ShareButton } from "@/components/share-button";
import { dateUa } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVideo((await params).slug);
  return { title: v?.title ?? "Відео", openGraph: { images: v?.img ? [v.img] : undefined } };
}

export default async function Video({ params }: Props) {
  const v = await getVideo((await params).slug);
  if (!v) notFound();
  const more = await listVideos(1, 5);
  return (
    <div className="wrap py-8">
      <Breadcrumbs items={[{ href: "/videos.html", label: "Відеоогляди" }, { label: v.title }]} />
      <div className="mx-auto mt-6 max-w-5xl">
        <div className="aspect-video overflow-hidden rounded-[32px] bg-ink shadow-lift">
          {v.ytId ? (
            <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${v.ytId}`} title={v.title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
          ) : null}
        </div>
        <h1 className="display mt-8 text-[clamp(1.6rem,3.4vw,2.5rem)]">{v.title}</h1>
        <p className="mt-2 text-muted">{v.sub}{v.publishedAt ? ` · ${dateUa(v.publishedAt)}` : ""}{v.duration ? ` · ${v.duration}` : ""}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ShareButton title={v.title} />
          {v.ytId && <a className="btn btn-dark" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/watch?v=${v.ytId}`}>Дивитись на YouTube</a>}
        </div>
      </div>
      <div className="mt-16"><SectionHead kicker="Ще" title="Інші відео" href="/videos.html" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{more.rows.filter((x) => x.slug !== v.slug).slice(0, 4).map((x) => (<VideoCard key={x.slug} v={x} />))}</div></div>
    </div>
  );
}
