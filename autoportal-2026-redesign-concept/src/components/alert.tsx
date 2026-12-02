import type { ReactNode } from "react";

export function Alert({ kind = "info", children }: { kind?: "info" | "error" | "success"; children: ReactNode }) {
  const c = kind === "error" ? "border-red-200 bg-red-50 text-red-800" : kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-sky/20 bg-sky/5 text-ink";
  return <div role={kind === "error" ? "alert" : "status"} className={`pop rounded-2xl border px-4 py-3 text-sm font-semibold ${c}`}>{children}</div>;
}

