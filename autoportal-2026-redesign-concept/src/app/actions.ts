"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { favorites, messages, models, reviews, users } from "@/db/schema";
import { endSession, getUser, hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { ready } from "@/lib/seed";

export type FormState = { ok?: boolean; error?: string; message?: string; fields?: Record<string, string> } | null;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function safeNext(n: string) {
  return n.startsWith("/") && !n.startsWith("//") ? n : "/cabinet";
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  await ready();
  const email = str(fd, "email").toLowerCase();
  const nick = str(fd, "nick");
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const fields = { email, nick };
  if (!emailRe.test(email)) return { error: "Вкажіть коректний e-mail.", fields };
  if (nick.length < 3 || nick.length > 24 || !/^[\p{L}\p{N}_.-]+$/u.test(nick))
    return { error: "Нік: 3–24 символи, літери, цифри, «_», «-» або «.».", fields };
  if (password.length < 8) return { error: "Пароль має містити щонайменше 8 символів.", fields };
  if (password !== confirm) return { error: "Паролі не збігаються.", fields };
  if (fd.get("terms") !== "on") return { error: "Підтвердьте згоду з умовами користування.", fields };
  const [exists] = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, email), sql`lower(${users.nick}) = ${nick.toLowerCase()}`))
    .limit(1);
  if (exists) return { error: "Користувач із таким e-mail або ніком уже існує.", fields };
  const [u] = await db.insert(users).values({ email, nick, passwordHash: await hashPassword(password) }).returning({ id: users.id });
  await startSession(u.id);
  redirect("/cabinet");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  await ready();
  const id = str(fd, "identity").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));
  const fields = { identity: str(fd, "identity") };
  if (!id || !password) return { error: "Введіть e-mail або нік і пароль.", fields };
  const [u] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), sql`lower(${users.nick}) = ${id}`))
    .limit(1);
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { error: "Невірний логін або пароль.", fields };
  await startSession(u.id);
  redirect(next);
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login.html");
  const nick = str(fd, "nick");
  const phone = str(fd, "phone");
  const city = str(fd, "city");
  if (nick.length < 3 || nick.length > 24 || !/^[\p{L}\p{N}_.-]+$/u.test(nick)) return { error: "Нік: 3–24 символи, літери, цифри, «_», «-» або «.»." };
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) return { error: "Некоректний номер телефону." };
  const [dupe] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(sql`lower(${users.nick}) = ${nick.toLowerCase()}`, sql`${users.id} <> ${user.id}`))
    .limit(1);
  if (dupe) return { error: "Цей нік уже зайнятий." };
  await db.update(users).set({ nick, phone: phone || null, city: city || null }).where(eq(users.id, user.id));
  revalidatePath("/cabinet");
  return { ok: true, message: "Профіль збережено." };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login.html");
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const [u] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!u || !(await verifyPassword(current, u.passwordHash))) return { error: "Поточний пароль невірний." };
  if (next.length < 8) return { error: "Новий пароль має містити щонайменше 8 символів." };
  await db.update(users).set({ passwordHash: await hashPassword(next) }).where(eq(users.id, user.id));
  return { ok: true, message: "Пароль змінено." };
}

export async function toggleFavoriteAction(slug: string): Promise<{ ok: boolean; added?: boolean; login?: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false, login: true };
  const [m] = await db.select({ slug: models.slug }).from(models).where(eq(models.slug, slug)).limit(1);
  if (!m) return { ok: false };
  const [ex] = await db
    .select({ s: favorites.modelSlug })
    .from(favorites)
    .where(and(eq(favorites.userId, user.id), eq(favorites.modelSlug, slug)))
    .limit(1);
  if (ex) {
    await db.delete(favorites).where(and(eq(favorites.userId, user.id), eq(favorites.modelSlug, slug)));
  } else {
    await db.insert(favorites).values({ userId: user.id, modelSlug: slug }).onConflictDoNothing();
  }
  revalidatePath("/cabinet");
  return { ok: true, added: !ex };
}

const RATING_KEYS = ["Надійність", "Зовнішній вигляд", "Комфорт", "Ходова"];

export async function addReviewAction(_: FormState, fd: FormData): Promise<FormState> {
  await ready();
  const user = await getUser();
  const slug = str(fd, "model");
  const body = str(fd, "body");
  const pros = str(fd, "pros");
  const cons = str(fd, "cons");
  const trim = str(fd, "trim");
  const year = str(fd, "year");
  const km = str(fd, "km");
  const guest = str(fd, "author");
  const fields = { body, pros, cons, trim, year, km, author: guest };
  const [m] = await db.select({ slug: models.slug }).from(models).where(eq(models.slug, slug)).limit(1);
  if (!m) return { error: "Модель не знайдено.", fields };
  const author = user?.nick ?? guest;
  if (author.length < 2 || author.length > 40) return { error: "Вкажіть імʼя (2–40 символів).", fields };
  if (body.length < 10) return { error: "Відгук закороткий — напишіть хоча б кілька речень (від 10 символів).", fields };
  if (body.length > 4000) return { error: "Відгук задовгий (макс. 4000 символів).", fields };
  if (year && !/^(19|20)\d{2}$/.test(year)) return { error: "Рік випуску має бути у форматі 2018.", fields };
  const ratings: Record<string, number> = {};
  for (const k of RATING_KEYS) {
    const v = Number(fd.get(`r_${k}`));
    if (v >= 1 && v <= 5) ratings[k] = Math.round(v);
  }
  if (!Object.keys(ratings).length) return { error: "Поставте хоча б одну оцінку.", fields };
  await db.insert(reviews).values({ modelSlug: slug, userId: user?.id ?? null, author, trim, year, km, ratings, pros, cons, body });
  await db.update(models).set({ reviewCount: sql`${models.reviewCount} + 1` }).where(eq(models.slug, slug));
  revalidatePath(`/newcars/${slug}/comments`);
  revalidatePath("/catalogue/comments");
  return { ok: true, message: "Дякуємо! Ваш відгук опубліковано." };
}

export async function deleteReviewAction(id: number) {
  const user = await getUser();
  if (!user) return;
  const [r] = await db.select().from(reviews).where(and(eq(reviews.id, id), eq(reviews.userId, user.id))).limit(1);
  if (!r) return;
  await db.delete(reviews).where(eq(reviews.id, id));
  await db.update(models).set({ reviewCount: sql`greatest(${models.reviewCount} - 1, 0)` }).where(eq(models.slug, r.modelSlug));
  revalidatePath("/cabinet");
  revalidatePath(`/newcars/${r.modelSlug}/comments`);
}

export async function sendMessageAction(_: FormState, fd: FormData): Promise<FormState> {
  await ready();
  const user = await getUser();
  const name = str(fd, "name");
  const email = str(fd, "email");
  const subject = str(fd, "subject");
  const body = str(fd, "body");
  const fields = { name, email, subject, body };
  if (name.length < 2) return { error: "Вкажіть ваше імʼя.", fields };
  if (!emailRe.test(email)) return { error: "Вкажіть коректний e-mail для відповіді.", fields };
  if (body.length < 10) return { error: "Повідомлення закоротке (від 10 символів).", fields };
  if (body.length > 5000) return { error: "Повідомлення задовге.", fields };
  await db.insert(messages).values({ userId: user?.id ?? null, name, email, subject, body });
  return { ok: true, message: "Повідомлення надіслано. Ми відповімо на вказану пошту." };
}
