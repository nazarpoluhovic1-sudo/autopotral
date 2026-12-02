import type { Metadata } from "next";
import { PostList } from "@/components/post-pages";
import { first } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Тест-драйви", description: "Детальні огляди автомобілів з фото — як авто поводиться в реальному житті: розгін, підвіска, витрата.", alternates: { canonical: "/test-drives.html" } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = Math.max(1, Number(first((await searchParams).page)) || 1);
  return (
    <PostList kinds={["testdrive"]} title="Тест-драйви" sub="Детальні огляди автомобілів з фото — як авто поводиться в реальному житті: розгін, підвіска, витрата." base="/test-drives.html" page={page} crumbs={[{ label: "Тест-драйви" }]} tabs={false} tabBase="/test-drives/" />
  );
}
