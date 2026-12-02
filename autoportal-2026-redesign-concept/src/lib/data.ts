import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  brands,
  dealers,
  favorites,
  glossary,
  kv,
  models,
  pages,
  posts,
  reviews,
  videos,
} from "@/db/schema";
import { ready } from "@/lib/seed";

export type Model = typeof models.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Video = typeof videos.$inferSelect;

export type ModelCard = Pick<
  Model,
  "slug" | "brandSlug" | "title" | "name" | "status" | "priceMin" | "priceMax" | "photos" | "photoCount" | "reviewCount" | "body" | "fuels" | "powerMax" | "description"
>;

const cardCols = {
  slug: models.slug,
  brandSlug: models.brandSlug,
  title: models.title,
  name: models.name,
  status: models.status,
  priceMin: models.priceMin,
  priceMax: models.priceMax,
  // only the first 4 photos are needed for cards
  photos: sql<string[]>`case when jsonb_array_length(${models.photos}) > 4 then jsonb_path_query_array(${models.photos}, '$[0 to 3]') else ${models.photos} end`,
  photoCount: models.photoCount,
  reviewCount: models.reviewCount,
  body: models.body,
  fuels: models.fuels,
  powerMax: models.powerMax,
  description: models.description,
};

/* ----------------------------- catalog ----------------------------- */

export const BODY_TYPES = [
  "хетчбек",
  "седан",
  "універсал",
  "кросовер",
  "позашляховик",
  "мінівен",
  "купе",
  "кабріолет",
  "пікап",
  "спорткар",
  "фургон",
] as const;

export const PRICE_BUCKETS: { id: string; label: string; min?: number; max?: number }[] = [
  { id: "0-10", label: "до 10 000 $", max: 10000 },
  { id: "10-20", label: "10 – 20 тис. $", min: 10000, max: 20000 },
  { id: "20-30", label: "20 – 30 тис. $", min: 20000, max: 30000 },
  { id: "30-50", label: "30 – 50 тис. $", min: 30000, max: 50000 },
  { id: "50-80", label: "50 – 80 тис. $", min: 50000, max: 80000 },
  { id: "80+", label: "від 80 000 $", min: 80000 },
];

export const FUELS: { id: string; label: string }[] = [
  { id: "Бензин", label: "Бензин" },
  { id: "Дизель", label: "Дизель" },
  { id: "Електрика", label: "Електро" },
  { id: "Електрика/бензин", label: "Гібрид" },
  { id: "Газ/бензин", label: "Газ / бензин" },
];

export const POWER_BUCKETS: { id: string; label: string; min?: number; max?: number }[] = [
  { id: "0-100", label: "до 100 к.с.", max: 100 },
  { id: "100-200", label: "100 – 200 к.с.", min: 100, max: 200 },
  { id: "200+", label: "понад 200 к.с.", min: 200 },
];

export const SORTS: { id: string; label: string }[] = [
  { id: "popular", label: "Популярні" },
  { id: "price_asc", label: "Спочатку дешевші" },
  { id: "price_desc", label: "Спочатку дорожчі" },
  { id: "power_desc", label: "Найпотужніші" },
  { id: "reviews", label: "Найбільше відгуків" },
  { id: "name", label: "За назвою" },
];

export type CatalogParams = {
  q?: string;
  brand?: string;
  body?: string;
  fuel?: string;
  price?: string;
  power?: string;
  status?: string; // on | all | archive
  sort?: string;
  page?: number;
  pageSize?: number;
  withPhoto?: boolean;
};

function catalogWhere(p: CatalogParams): SQL | undefined {
  const w: SQL[] = [];
  const status = p.status ?? "on";
  if (status === "on") w.push(or(eq(models.status, "Випускається"), eq(models.status, "Анонс"))!);
  if (status === "archive") w.push(eq(models.status, "Знято з виробництва"));
  if (p.q?.trim()) {
    const q = `%${p.q.trim().replace(/[%_]/g, " ")}%`;
    w.push(or(ilike(models.title, q), ilike(models.name, q), ilike(models.description, q))!);
  }
  if (p.brand) w.push(eq(models.brandSlug, p.brand));
  if (p.body) w.push(eq(models.body, p.body));
  if (p.fuel) w.push(sql`${models.fuels} @> ${JSON.stringify([p.fuel])}::jsonb`);
  const pb = PRICE_BUCKETS.find((b) => b.id === p.price);
  if (pb) {
    w.push(sql`${models.priceMin} is not null`);
    if (pb.min) w.push(sql`${models.priceMin} >= ${pb.min}`);
    if (pb.max) w.push(sql`${models.priceMin} < ${pb.max}`);
  }
  const pw = POWER_BUCKETS.find((b) => b.id === p.power);
  if (pw) {
    w.push(sql`${models.powerMax} is not null`);
    if (pw.min) w.push(sql`${models.powerMax} >= ${pw.min}`);
    if (pw.max) w.push(sql`${models.powerMax} < ${pw.max}`);
  }
  if (p.withPhoto) w.push(sql`jsonb_array_length(${models.photos}) > 0`);
  return w.length ? and(...w) : undefined;
}

export async function searchModels(p: CatalogParams) {
  await ready();
  const pageSize = p.pageSize ?? 12;
  const page = Math.max(1, p.page ?? 1);
  const where = catalogWhere(p);
  const order: SQL[] = [];
  switch (p.sort) {
    case "price_asc":
      order.push(sql`${models.priceMin} asc nulls last`);
      break;
    case "price_desc":
      order.push(sql`${models.priceMin} desc nulls last`);
      break;
    case "power_desc":
      order.push(sql`${models.powerMax} desc nulls last`);
      break;
    case "reviews":
      order.push(desc(models.reviewCount));
      break;
    case "name":
      order.push(asc(models.title));
      break;
    default:
      order.push(desc(models.reviewCount), desc(models.photoCount));
  }
  order.push(asc(models.slug));
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(cardCols)
      .from(models)
      .where(where)
      .orderBy(...order)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(models).where(where),
  ]);
  return { rows: rows as ModelCard[], total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export const getModel = cache(async (slug: string) => {
  await ready();
  const [m] = await db.select().from(models).where(eq(models.slug, slug)).limit(1);
  return m ?? null;
});

export async function getModelCards(slugs: string[]) {
  await ready();
  if (!slugs.length) return [];
  const rows = (await db.select(cardCols).from(models).where(inArray(models.slug, slugs))) as ModelCard[];
  const order = new Map(slugs.map((s, i) => [s, i]));
  return rows.sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
}

export async function getModelsFull(slugs: string[]) {
  await ready();
  if (!slugs.length) return [];
  const rows = await db.select().from(models).where(inArray(models.slug, slugs));
  const order = new Map(slugs.map((s, i) => [s, i]));
  return rows.sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
}

export async function popularModels(n = 8, opts: { body?: string; brand?: string; excludeSlug?: string } = {}) {
  await ready();
  const w: SQL[] = [
    eq(models.status, "Випускається"),
    sql`jsonb_array_length(${models.photos}) > 0`,
    sql`${models.priceMin} is not null`,
  ];
  if (opts.body) w.push(eq(models.body, opts.body));
  if (opts.brand) w.push(eq(models.brandSlug, opts.brand));
  if (opts.excludeSlug) w.push(sql`${models.slug} <> ${opts.excludeSlug}`);
  return (await db
    .select(cardCols)
    .from(models)
    .where(and(...w))
    .orderBy(desc(models.reviewCount), asc(models.slug))
    .limit(n)) as ModelCard[];
}

export async function bodyCounts() {
  await ready();
  const rows = await db
    .select({ body: models.body, c: sql<number>`count(*)::int` })
    .from(models)
    .where(and(eq(models.status, "Випускається"), sql`${models.body} is not null`))
    .groupBy(models.body);
  return Object.fromEntries(rows.map((r) => [r.body as string, r.c])) as Record<string, number>;
}

export async function modelsByBrand(brandSlug: string) {
  await ready();
  return (await db
    .select(cardCols)
    .from(models)
    .where(eq(models.brandSlug, brandSlug))
    .orderBy(sql`${models.archive} asc`, desc(models.reviewCount), asc(models.name))) as ModelCard[];
}

export async function photoGalleryModels(page: number, pageSize = 24) {
  await ready();
  const where = sql`jsonb_array_length(${models.photos}) > 0`;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(cardCols)
      .from(models)
      .where(where)
      .orderBy(desc(models.photoCount), asc(models.slug))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(models).where(where),
  ]);
  return { rows: rows as ModelCard[], total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

/* ----------------------------- brands ----------------------------- */

export const getBrands = cache(async () => {
  await ready();
  return db.select().from(brands).orderBy(asc(brands.sort));
});

export const getBrand = cache(async (slug: string) => {
  await ready();
  const [b] = await db.select().from(brands).where(eq(brands.slug, slug)).limit(1);
  return b ?? null;
});

export async function brandMap() {
  const all = await getBrands();
  return new Map<string, Brand>(all.map((b) => [b.slug, b]));
}

/* ----------------------------- posts ----------------------------- */

export type PostKind = "news" | "article" | "pub" | "testdrive";

export async function listPosts(opts: {
  kinds: PostKind[];
  catSlug?: string;
  modelSlug?: string;
  q?: string;
  page?: number;
  pageSize?: number;
  offset?: number;
}) {
  await ready();
  const pageSize = opts.pageSize ?? 12;
  const page = Math.max(1, opts.page ?? 1);
  const w: SQL[] = [inArray(posts.kind, opts.kinds)];
  if (opts.catSlug) w.push(eq(posts.catSlug, opts.catSlug));
  if (opts.modelSlug) w.push(eq(posts.modelSlug, opts.modelSlug));
  if (opts.q) {
    const q = `%${opts.q.replace(/[%_]/g, " ")}%`;
    w.push(or(ilike(posts.title, q), ilike(posts.excerpt, q))!);
  }
  const where = and(...w);
  const cols = {
    id: posts.id,
    kind: posts.kind,
    href: posts.href,
    cat: posts.cat,
    catSlug: posts.catSlug,
    modelSlug: posts.modelSlug,
    title: posts.title,
    excerpt: posts.excerpt,
    deck: posts.deck,
    img: posts.img,
    author: posts.author,
    avatar: posts.avatar,
    publishedAt: posts.publishedAt,
    views: posts.views,
    readTime: posts.readTime,
  };
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(cols)
      .from(posts)
      .where(where)
      .orderBy(desc(posts.publishedAt))
      .limit(pageSize)
      .offset(opts.offset ?? (page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(posts).where(where),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
}
export type PostCard = Awaited<ReturnType<typeof listPosts>>["rows"][number];

export async function getPost(href: string) {
  await ready();
  const [p] = await db.select().from(posts).where(eq(posts.href, href)).limit(1);
  return p ?? null;
}

export async function postCats(kinds: PostKind[]) {
  await ready();
  const rows = await db
    .select({ slug: posts.catSlug, name: posts.cat, c: sql<number>`count(*)::int` })
    .from(posts)
    .where(and(inArray(posts.kind, kinds), sql`${posts.catSlug} <> ''`))
    .groupBy(posts.catSlug, posts.cat)
    .orderBy(desc(sql`count(*)`));
  return rows;
}

export async function relatedPosts(p: Post, n = 3) {
  await ready();
  return db
    .select({
      id: posts.id,
      kind: posts.kind,
      href: posts.href,
      cat: posts.cat,
      title: posts.title,
      img: posts.img,
      publishedAt: posts.publishedAt,
      views: posts.views,
      author: posts.author,
      avatar: posts.avatar,
      excerpt: posts.excerpt,
      catSlug: posts.catSlug,
      modelSlug: posts.modelSlug,
      deck: posts.deck,
      readTime: posts.readTime,
    })
    .from(posts)
    .where(and(eq(posts.kind, p.kind), sql`${posts.id} <> ${p.id}`))
    .orderBy(desc(posts.publishedAt))
    .limit(n);
}

/* ----------------------------- videos ----------------------------- */

export async function listVideos(page = 1, pageSize = 12) {
  await ready();
  const [rows, [{ total }]] = await Promise.all([
    db.select().from(videos).orderBy(desc(videos.publishedAt), asc(videos.slug)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(videos),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getVideo(slug: string) {
  await ready();
  const [v] = await db.select().from(videos).where(eq(videos.slug, slug)).limit(1);
  return v ?? null;
}

/* ----------------------------- reviews ----------------------------- */

export async function listReviews(opts: { modelSlug?: string; page?: number; pageSize?: number; userId?: number }) {
  await ready();
  const pageSize = opts.pageSize ?? 10;
  const page = Math.max(1, opts.page ?? 1);
  const w: SQL[] = [];
  if (opts.modelSlug) w.push(eq(reviews.modelSlug, opts.modelSlug));
  if (opts.userId) w.push(eq(reviews.userId, opts.userId));
  const where = w.length ? and(...w) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        r: reviews,
        modelTitle: models.title,
        modelPhoto: sql<string | null>`${models.photos}->>0`,
      })
      .from(reviews)
      .leftJoin(models, eq(models.slug, reviews.modelSlug))
      .where(where)
      .orderBy(desc(reviews.createdAt), desc(reviews.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(reviews).where(where),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function reviewStats(modelSlug: string) {
  await ready();
  const rows = await db.select({ ratings: reviews.ratings }).from(reviews).where(eq(reviews.modelSlug, modelSlug));
  const sums: Record<string, { s: number; n: number }> = {};
  for (const r of rows) {
    for (const [k, v] of Object.entries(r.ratings ?? {})) {
      sums[k] ??= { s: 0, n: 0 };
      sums[k].s += v;
      sums[k].n += 1;
    }
  }
  const byKey = Object.entries(sums).map(([k, v]) => ({ key: k, avg: v.s / v.n }));
  const avg = byKey.length ? byKey.reduce((a, b) => a + b.avg, 0) / byKey.length : null;
  return { count: rows.length, avg, byKey };
}

/* ----------------------------- misc ----------------------------- */

export async function getPage(slug: string) {
  await ready();
  const [p] = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
  return p ?? null;
}

export async function getKv<T>(key: string, fallback: T): Promise<T> {
  await ready();
  const [r] = await db.select().from(kv).where(eq(kv.key, key)).limit(1);
  return (r?.value as T) ?? fallback;
}

export async function listGlossary() {
  await ready();
  return db.select({ id: glossary.id, term: glossary.term, full: glossary.full }).from(glossary).orderBy(asc(glossary.term));
}
export async function getGlossary(id: number) {
  await ready();
  const [g] = await db.select().from(glossary).where(eq(glossary.id, id)).limit(1);
  return g ?? null;
}

export async function dealerCities() {
  await ready();
  return db
    .select({ city: dealers.city, c: sql<number>`count(*)::int` })
    .from(dealers)
    .groupBy(dealers.city)
    .orderBy(desc(sql`count(*)`));
}
export async function listDealers(opts: { city?: string; q?: string; page?: number; pageSize?: number }) {
  await ready();
  const pageSize = opts.pageSize ?? 24;
  const page = Math.max(1, opts.page ?? 1);
  const w: SQL[] = [];
  if (opts.city) w.push(eq(dealers.city, opts.city));
  if (opts.q) {
    const q = `%${opts.q.replace(/[%_]/g, " ")}%`;
    w.push(or(ilike(dealers.name, q), ilike(dealers.brands, q), ilike(dealers.addr, q))!);
  }
  const where = w.length ? and(...w) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db.select().from(dealers).where(where).orderBy(asc(dealers.name)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: sql<number>`count(*)::int` }).from(dealers).where(where),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function siteStats() {
  await ready();
  const [[m], [p], [v], [r]] = await Promise.all([
    db.select({ c: sql<number>`count(*)::int` }).from(models),
    db.select({ c: sql<number>`count(*)::int` }).from(posts),
    db.select({ c: sql<number>`count(*)::int` }).from(videos),
    db.select({ c: sql<number>`count(*)::int` }).from(reviews),
  ]);
  return { models: m.c, posts: p.c, videos: v.c, reviews: r.c };
}

export async function favoriteSlugs(userId: number) {
  await ready();
  const rows = await db.select({ s: favorites.modelSlug }).from(favorites).where(eq(favorites.userId, userId)).orderBy(desc(favorites.createdAt));
  return rows.map((r) => r.s);
}

/** Global site search. */
export async function siteSearch(q: string) {
  await ready();
  const like = `%${q.replace(/[%_]/g, " ")}%`;
  const [m, b, p, g] = await Promise.all([
    searchModels({ q, status: "all", pageSize: 8 }),
    db.select().from(brands).where(ilike(brands.name, like)).limit(8),
    db
      .select({ id: posts.id, kind: posts.kind, href: posts.href, title: posts.title, img: posts.img, publishedAt: posts.publishedAt, cat: posts.cat, excerpt: posts.excerpt })
      .from(posts)
      .where(or(ilike(posts.title, like), ilike(posts.excerpt, like)))
      .orderBy(desc(posts.publishedAt))
      .limit(8),
    db.select({ id: glossary.id, term: glossary.term, full: glossary.full }).from(glossary).where(or(ilike(glossary.term, like), ilike(glossary.full, like))).limit(6),
  ]);
  return { models: m, brands: b, posts: p, glossary: g };
}

export async function dealersForBrand(name: string, n = 4) {
  await ready();
  return db
    .select()
    .from(dealers)
    .where(and(ilike(dealers.brands, `%${name.replace(/[%_]/g, " ")}%`), sql`${dealers.phone} <> ''`))
    .orderBy(asc(dealers.id))
    .limit(n);
}

export async function dealerCountForBrand(name: string) {
  await ready();
  const [r] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(dealers)
    .where(ilike(dealers.brands, `%${name.replace(/[%_]/g, " ")}%`));
  return r.c;
}
