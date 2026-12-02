import type { MetadataRoute } from "next";
import { db } from "@/db";
import { brands, models, posts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ready } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ready();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://autoportal.ua";
  const [b, m, p] = await Promise.all([
    db.select({ s: brands.slug }).from(brands),
    db.select({ s: models.slug }).from(models).where(eq(models.status, "Випускається")).limit(1500),
    db.select({ h: posts.href }).from(posts).orderBy(desc(posts.publishedAt)).limit(500),
  ]);
  const fixed = ["/", "/newcars.html", "/catalogue/newcars/selection.html", "/catalogue/newcars/compare.html", "/news.html", "/articles/", "/pubs/", "/test-drives.html", "/videos.html", "/catalogue/comments.html", "/catalogue/fotos.html", "/catalogue/automarkets.html", "/rating.html", "/goodies.html", "/goodies/credit.html", "/goodies/customs.html", "/goodies/registration_costs.html", "/goodies/glossary.html", "/goodies/pdd.html", "/forum.html", "/about.html", "/contacts.html", "/legal.html", "/content_terms.html", "/privacy.html", "/commercial.html"];
  return [...fixed, ...b.map((x) => `/newcars/${x.s}.html`), ...m.map((x) => `/newcars/${x.s}.html`), ...p.map((x) => x.h)].map((u) => ({ url: base + u }));
}
