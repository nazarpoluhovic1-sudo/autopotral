"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Alert } from "@/components/alert";
import { ArrowRight, LoaderCircle, Star, Lock, Mail, UserRound } from "@/components/icons";
import {
  addReviewAction,
  changePasswordAction,
  loginAction,
  registerAction,
  sendMessageAction,
  updateProfileAction,
  type FormState,
} from "@/app/actions";

export function Submit({ children, className = "btn-primary" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn ${className}`}>
      {pending ? <LoaderCircle size={18} className="animate-spin" /> : null}
      {children}
    </button>
  );
}

function Field({ label, name, type = "text", defaultValue, placeholder, required, autoComplete, hint, icon }: { label: string; name: string; type?: string; defaultValue?: string; placeholder?: string; required?: boolean; autoComplete?: string; hint?: string; icon?: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}{required && <span className="text-ember"> *</span>}</span>
      <span className="relative block">
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">{icon}</span>}
        <input className={`input ${icon ? "!pl-11" : ""}`} name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} required={required} autoComplete={autoComplete} />
      </span>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

function Status({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <Alert kind="error">{state.error}</Alert>;
  if (state.ok) return <Alert kind="success">{state.message}</Alert>;
  return null;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="E-mail або нік" name="identity" defaultValue={state?.fields?.identity} required autoComplete="username" icon={<UserRound size={18} />} />
      <Field label="Пароль" name="password" type="password" required autoComplete="current-password" icon={<Lock size={18} />} />
      <Status state={state} />
      <Submit className="btn-primary btn-lg w-full">Увійти <ArrowRight size={18} className="arrow" /></Submit>
      <p className="text-center text-sm text-muted">
        Немає акаунта? <Link href="/registration.html" className="font-bold text-ember-600 hover:underline">Зареєструватися</Link>
        <br />
        Забули пароль? <Link href="/contacts.html" className="font-bold text-ember-600 hover:underline">Напишіть нам</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="E-mail" name="email" type="email" defaultValue={state?.fields?.email} required autoComplete="email" icon={<Mail size={18} />} />
      <Field label="Нік" name="nick" defaultValue={state?.fields?.nick} required autoComplete="username" hint="3–24 символи: літери, цифри, «_», «-», «.»" icon={<UserRound size={18} />} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Пароль" name="password" type="password" required autoComplete="new-password" hint="Щонайменше 8 символів" />
        <Field label="Повторіть пароль" name="confirm" type="password" required autoComplete="new-password" />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="terms" className="check mt-0.5" />
        <span>Погоджуюсь з <Link href="/legal.html" className="font-bold text-ink underline">договором оферти</Link> та <Link href="/privacy.html" className="font-bold text-ink underline">політикою конфіденційності</Link></span>
      </label>
      <Status state={state} />
      <Submit className="btn-primary btn-lg w-full">Створити акаунт <ArrowRight size={18} className="arrow" /></Submit>
      <p className="text-center text-sm text-muted">Вже є акаунт? <Link href="/login.html" className="font-bold text-ember-600 hover:underline">Увійти</Link></p>
    </form>
  );
}

export function ContactForm({ defaults }: { defaults?: { name?: string; email?: string } }) {
  const [state, action] = useActionState(sendMessageAction, null);
  return (
    <form action={action} className="space-y-4" key={state?.ok ? "sent" : "form"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ваше ім’я" name="name" defaultValue={state?.fields?.name ?? defaults?.name} required autoComplete="name" />
        <Field label="E-mail для відповіді" name="email" type="email" defaultValue={state?.fields?.email ?? defaults?.email} required autoComplete="email" />
      </div>
      <Field label="Тема" name="subject" defaultValue={state?.fields?.subject} />
      <label className="block">
        <span className="label">Повідомлення <span className="text-ember">*</span></span>
        <textarea name="body" className="textarea" rows={6} defaultValue={state?.fields?.body} required />
      </label>
      <Status state={state} />
      <Submit className="btn-primary btn-lg">Надіслати <ArrowRight size={18} className="arrow" /></Submit>
    </form>
  );
}

const RATINGS = ["Надійність", "Зовнішній вигляд", "Комфорт", "Ходова"];

function RatingInput({ name }: { name: string }) {
  const [v, setV] = useState(0);
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
      <span className="text-sm font-bold">{name}</span>
      <span className="flex gap-0.5" onMouseLeave={() => setHover(0)}>
        <input type="hidden" name={`r_${name}`} value={v || ""} />
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onMouseEnter={() => setHover(i)} onClick={() => setV(v === i ? 0 : i)} aria-label={`${name}: ${i} з 5`} aria-pressed={v >= i} className="p-0.5 transition hover:scale-125">
            <Star size={22} className={(hover || v) >= i ? "text-gold" : "text-line"} fill={(hover || v) >= i ? "currentColor" : "none"} />
          </button>
        ))}
      </span>
    </div>
  );
}

export function ReviewForm({ model, nick }: { model: string; nick?: string | null }) {
  const [state, action] = useActionState(addReviewAction, null);
  return (
    <form action={action} className="space-y-4" key={state?.ok ? "sent" : "form"}>
      <input type="hidden" name="model" value={model} />
      <div className="grid gap-2 sm:grid-cols-2">{RATINGS.map((r) => (<RatingInput key={r} name={r} />))}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        {nick ? (
          <div><span className="label">Ваш нік</span><div className="input flex items-center font-bold">{nick}</div></div>
        ) : (
          <Field label="Ваше ім’я" name="author" defaultValue={state?.fields?.author} required />
        )}
        <Field label="Комплектація" name="trim" defaultValue={state?.fields?.trim} placeholder="Напр. 1.6 MT Comfort" />
        <Field label="Рік випуску" name="year" defaultValue={state?.fields?.year} placeholder="2018" />
        <Field label="Пробіг" name="km" defaultValue={state?.fields?.km} placeholder="120 тис. км" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Плюси" name="pros" defaultValue={state?.fields?.pros} />
        <Field label="Мінуси" name="cons" defaultValue={state?.fields?.cons} />
      </div>
      <label className="block">
        <span className="label">Ваш відгук <span className="text-ember">*</span></span>
        <textarea name="body" rows={5} className="textarea" defaultValue={state?.fields?.body} placeholder="Розкажіть про досвід експлуатації: витрата, комфорт, надійність, сервіс…" required />
      </label>
      <Status state={state} />
      <Submit className="btn-primary btn-lg">Опублікувати відгук</Submit>
    </form>
  );
}

export function ProfileForm({ user }: { user: { nick: string; email: string; phone: string | null; city: string | null } }) {
  const [state, action] = useActionState(updateProfileAction, null);
  return (
    <form action={action} className="space-y-4">
      <div><span className="label">E-mail</span><div className="input flex items-center text-muted">{user.email}</div></div>
      <Field label="Нік" name="nick" defaultValue={user.nick} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Телефон" name="phone" type="tel" defaultValue={user.phone ?? ""} placeholder="+380…" />
        <Field label="Місто" name="city" defaultValue={user.city ?? ""} />
      </div>
      <Status state={state} />
      <Submit className="btn-dark">Зберегти зміни</Submit>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="space-y-4" key={state?.ok ? "ok" : "f"}>
      <Field label="Поточний пароль" name="current" type="password" required autoComplete="current-password" />
      <Field label="Новий пароль" name="next" type="password" required autoComplete="new-password" hint="Щонайменше 8 символів" />
      <Status state={state} />
      <Submit className="btn-outline">Змінити пароль</Submit>
    </form>
  );
}
