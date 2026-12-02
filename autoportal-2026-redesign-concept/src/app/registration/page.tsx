import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { RegisterForm } from "@/components/forms";
import { AuthShell } from "@/components/auth-shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Реєстрація", robots: { index: false } };

export default async function Registration() {
  if (await getUser()) redirect("/cabinet");
  return (<AuthShell title="Створіть акаунт" sub="Безкоштовно. Обрані авто, відгуки та профіль — в одному кабінеті."><RegisterForm /></AuthShell>);
}
