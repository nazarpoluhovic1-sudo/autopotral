import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export type Trim = [name: string, engine: string, drive: string, power: string, consumption: string, price: string, fuel: string];

export const brands = pgTable("brands", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  logo: text("logo"),
  country: text("country"),
  founded: integer("founded"),
  site: text("site"),
  intro: text("intro").notNull().default(""),
  about: jsonb("about").$type<string[]>().notNull().default([]),
  modelsCount: integer("models_count").notNull().default(0),
  archive: boolean("archive").notNull().default(false),
  sort: integer("sort").notNull().default(0),
});

export const models = pgTable(
  "models",
  {
    slug: text("slug").primaryKey(),
    brandSlug: text("brand_slug").notNull(),
    title: text("title").notNull(),
    name: text("name").notNull(),
    status: text("status"),
    description: text("description").notNull().default(""),
    priceMin: integer("price_min"),
    priceMax: integer("price_max"),
    priceNote: text("price_note").notNull().default(""),
    photos: jsonb("photos").$type<string[]>().notNull().default([]),
    photoCount: integer("photo_count").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    body: text("body"),
    trims: jsonb("trims").$type<Trim[]>().notNull().default([]),
    fuels: jsonb("fuels").$type<string[]>().notNull().default([]),
    powerMax: integer("power_max"),
    generations: jsonb("generations").$type<string[]>().notNull().default([]),
    rivals: jsonb("rivals").$type<string[]>().notNull().default([]),
    archive: boolean("archive").notNull().default(false),
  },
  (t) => [
    index("models_brand_idx").on(t.brandSlug),
    index("models_body_idx").on(t.body),
    index("models_price_idx").on(t.priceMin),
    index("models_reviews_idx").on(t.reviewCount),
  ],
);

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(), // news | article | pub | testdrive
    href: text("href").notNull(),
    ext: text("ext").notNull(),
    catSlug: text("cat_slug").notNull().default(""),
    cat: text("cat").notNull().default(""),
    modelSlug: text("model_slug"),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    deck: text("deck").notNull().default(""),
    img: text("img"),
    author: text("author"),
    avatar: text("avatar"),
    authorRole: text("author_role"),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    views: integer("views").notNull().default(0),
    readTime: text("read_time"),
    body: text("body").notNull().default(""),
  },
  (t) => [
    uniqueIndex("posts_href_uq").on(t.href),
    index("posts_kind_idx").on(t.kind, t.publishedAt),
  ],
);

export const videos = pgTable("videos", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  img: text("img"),
  ytId: text("yt_id"),
  duration: text("duration"),
  sub: text("sub"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    nick: text("nick").notNull(),
    passwordHash: text("password_hash").notNull(),
    phone: text("phone"),
    city: text("city"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email), uniqueIndex("users_nick_uq").on(t.nick)],
);

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    extId: integer("ext_id"),
    modelSlug: text("model_slug").notNull(),
    userId: integer("user_id"),
    author: text("author").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    trim: text("trim").notNull().default(""),
    year: text("year").notNull().default(""),
    km: text("km").notNull().default(""),
    ratings: jsonb("ratings").$type<Record<string, number>>().notNull().default({}),
    pros: text("pros").notNull().default(""),
    cons: text("cons").notNull().default(""),
    body: text("body").notNull().default(""),
  },
  (t) => [index("reviews_model_idx").on(t.modelSlug, t.createdAt), uniqueIndex("reviews_ext_uq").on(t.extId)],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: integer("user_id").notNull(),
    modelSlug: text("model_slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.modelSlug] })],
);

export const glossary = pgTable("glossary", {
  id: integer("id").primaryKey(),
  term: text("term").notNull(),
  full: text("full").notNull().default(""),
  html: text("html").notNull().default(""),
});

export const pages = pgTable("pages", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  sub: text("sub").notNull().default(""),
  html: text("html").notNull().default(""),
});

export const dealers = pgTable(
  "dealers",
  {
    id: integer("id").primaryKey(),
    city: text("city").notNull(),
    name: text("name").notNull(),
    brands: text("brands").notNull().default(""),
    addr: text("addr").notNull().default(""),
    phone: text("phone").notNull().default(""),
  },
  (t) => [index("dealers_city_idx").on(t.city)],
);

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default(""),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const kv = pgTable("kv", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
});
