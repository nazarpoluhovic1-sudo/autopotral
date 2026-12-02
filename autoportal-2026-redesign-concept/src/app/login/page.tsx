import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { LoginForm } from "@/components/forms";
import { AuthShell } from "@/components/auth-shell";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Вхід", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await getUser()) redirect("/cabinet");
  const next = first((await searchParams).next);
  return (<AuthShell title="З поверненням" sub="Увійдіть, щоб зберігати обрані авто, писати відгуки й керувати профілем."><LoginForm next={next} /></AuthShell>);
}
