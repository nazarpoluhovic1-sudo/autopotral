import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  brands,
  dealers,
  glossary,
  kv,
  models,
  pages,
  posts,
  reviews,
  videos,
} from "@/db/schema";

/* eslint-disable @typescript-eslint/no-explicit-any */

function load<T = any>(name: string): T {
  const file = path.join(process.cwd(), "src", "data", "seed", `${name}.json`);
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

async function chunked<T>(rows: T[], size: number, fn: (part: T[]) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += size) {
    await fn(rows.slice(i, i + size));
  }
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

async function runSeed() {
  const brandData = load<any[]>("brands");
  const modelData = load<any[]>("models");
  const content = load<any>("content");
  const misc = load<any>("misc");
  const reviewData = load<any[]>("reviews");

  await chunked(
    brandData.map((b, i) => ({
      slug: b.slug,
      name: b.name,
      logo: b.logo ?? null,
      country: b.country ?? null,
      founded: b.founded ?? null,
      site: b.site ?? null,
      intro: b.intro ?? "",
      about: b.about ?? [],
      modelsCount: b.models?.length ?? b.count ?? 0,
      archive: !!b.archive,
      sort: i,
    })),
    100,
    (part) => db.insert(brands).values(part).onConflictDoNothing(),
  );

  await chunked(
    modelData.map((m) => ({
      slug: m.slug,
      brandSlug: m.brand,
      title: m.title,
      name: m.name,
      status: m.status ?? null,
      description: m.desc ?? "",
      priceMin: m.priceMin ?? null,
      priceMax: m.priceMax ?? null,
      priceNote: m.priceNote ?? "",
      photos: m.photos ?? [],
      photoCount: m.photoCount ?? 0,
      reviewCount: m.reviewCount ?? 0,
      body: m.body ?? null,
      trims: m.trims ?? [],
      fuels: m.fuels ?? [],
      powerMax: m.powerMax ?? null,
      generations: m.generations ?? [],
      rivals: m.rivals ?? [],
      archive: !!m.archive,
    })),
    150,
    (part) => db.insert(models).values(part).onConflictDoNothing(),
  );

  const seen = new Set<string>();
  const postRows: (typeof posts.$inferInsert)[] = [];
  const pushPost = (c: any, kind: string) => {
    if (!c.href || seen.has(c.href)) return;
    seen.add(c.href);
    let catSlug = "";
    let modelSlug: string | null = null;
    let ext = "";
    let m: RegExpMatchArray | null;
    if ((m = c.href.match(/^\/news\/([^/]+)\/(\d+)\.html$/))) {
      catSlug = m[1];
      ext = m[2];
    } else if ((m = c.href.match(/^\/articles\/([^/]+)\/(\d+)\.html$/))) {
      catSlug = m[1];
      ext = m[2];
    } else if ((m = c.href.match(/^\/pubs\/(\d+)\.html$/))) {
      ext = m[1];
    } else if ((m = c.href.match(/^\/newcars\/([^/]+)\/test-drives\/(\d+)\.html$/))) {
      modelSlug = m[1];
      ext = m[2];
    } else return;
    postRows.push({
      kind,
      href: c.href,
      ext,
      catSlug,
      cat: c.cat ?? "",
      modelSlug,
      title: c.title,
      excerpt: c.excerpt ?? "",
      deck: c.deck ?? "",
      img: c.img ?? null,
      author: c.author ?? null,
      avatar: c.avatar ?? null,
      authorRole: c.authorRole ?? null,
      publishedAt: c.date ? new Date(c.date) : new Date(),
      views: num(c.views),
      readTime: c.read || null,
      body: c.body ?? "",
    });
  };
  for (const c of content.news ?? []) pushPost(c, "news");
  for (const c of content.articles ?? []) pushPost(c, c.href.startsWith("/pubs/") ? "pub" : "article");
  for (const c of content.pubs ?? []) pushPost(c, "pub");
  for (const c of content.testdrives ?? []) pushPost(c, "testdrive");
  await chunked(postRows, 50, (part) => db.insert(posts).values(part).onConflictDoNothing());

  const vids = (content.videos ?? [])
    .map((v: any) => {
      const m = v.href.match(/^\/videos\/(.+)\.html$/);
      const y = (v.img as string).match(/\/vi\/([^/]+)\//);
      if (!m) return null;
      return {
        slug: m[1],
        title: v.title,
        img: v.img,
        ytId: y ? y[1] : null,
        duration: v.dur || null,
        sub: v.sub || null,
        publishedAt: v.date ? new Date(v.date) : null,
      };
    })
    .filter(Boolean);
  await chunked(vids as (typeof videos.$inferInsert)[], 100, (part) =>
    db.insert(videos).values(part).onConflictDoNothing(),
  );

  const known = new Set(modelData.map((m) => m.slug));
  await chunked(
    reviewData
      .filter((r) => known.has(r.model) && r.id)
      .map((r) => ({
        extId: r.id,
        modelSlug: r.model,
        author: r.author || "Гість",
        createdAt: r.date ? new Date(r.date) : new Date(),
        trim: r.trim ?? "",
        year: r.year ?? "",
        km: r.km ?? "",
        ratings: r.ratings ?? {},
        pros: r.pros ?? "",
        cons: r.cons ?? "",
        body: r.body ?? "",
      })),
    200,
    (part) => db.insert(reviews).values(part).onConflictDoNothing(),
  );

  await chunked<typeof glossary.$inferInsert>(
    (misc.glossary ?? []).map((g: any) => ({ id: g.id, term: g.term, full: g.full ?? "", html: g.html ?? "" })),
    100,
    (part) => db.insert(glossary).values(part).onConflictDoNothing(),
  );
  await db
    .insert(pages)
    .values(
      Object.entries(misc.pages ?? {}).map(([slug, p]: [string, any]) => ({
        slug,
        title: p.title,
        sub: p.sub ?? "",
        html: p.html ?? "",
      })),
    )
    .onConflictDoNothing();
  await chunked<typeof dealers.$inferInsert>(
    (misc.automarkets ?? []).map((d: any) => ({
      id: d.id,
      city: d.city,
      name: d.name,
      brands: d.brands ?? "",
      addr: d.addr ?? "",
      phone: d.phone ?? "",
    })),
    200,
    (part) => db.insert(dealers).values(part).onConflictDoNothing(),
  );
  await db
    .insert(kv)
    .values([
      { key: "rating", value: misc.rating ?? [] },
      { key: "forum", value: misc.forum ?? [] },
      { key: "dirs", value: misc.dirs ?? {} },
      { key: "seeded", value: true },
    ])
    .onConflictDoNothing();
}

const g = globalThis as typeof globalThis & { __apReady?: Promise<void> };

/** Ensures reference content is present. Idempotent and safe to call on every request. */
export function ready(): Promise<void> {
  if (!g.__apReady) {
    g.__apReady = (async () => {
      const res = await db.execute(sql`select count(*)::int as c from kv where key = 'seeded'`);
      const c = Number((res.rows[0] as { c: number } | undefined)?.c ?? 0);
      if (c > 0) return;
      await db.execute(sql`select pg_advisory_lock(7731001)`);
      try {
        const again = await db.execute(sql`select count(*)::int as c from kv where key = 'seeded'`);
        if (Number((again.rows[0] as { c: number }).c) === 0) await runSeed();
      } finally {
        await db.execute(sql`select pg_advisory_unlock(7731001)`);
      }
    })().catch((e) => {
      g.__apReady = undefined;
      throw e;
    });
  }
  return g.__apReady;
}
