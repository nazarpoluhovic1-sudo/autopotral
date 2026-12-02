"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, ListFilter, Rows3, Search, X, SlidersHorizontal } from "@/components/icons";

type Opt = { id: string; label: string };
type Props = {
  brands: { slug: string; name: string }[];
  bodies: Opt[];
  fuels: Opt[];
  prices: Opt[];
  powers: Opt[];
  sorts: Opt[];
  total: number;
  children: ReactNode;
};

const KEYS = ["q", "brand", "body", "fuel", "price", "power", "status"] as const;

export function CatalogShell({ brands, bodies, fuels, prices, powers, sorts, total, children }: Props) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(sp.get("q") ?? "");

  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const get = (k: string) => sp.get(k) ?? "";
  const push = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) n.set(k, v);
      else n.delete(k);
    }
    if (!("page" in patch)) n.delete("page");
    start(() => router.push(`${path}${n.toString() ? `?${n}` : ""}`, { scroll: false }));
  };
  const toggle = (k: string, v: string) => push({ [k]: get(k) === v ? null : v });
  const activeCount = KEYS.filter((k) => get(k) && !(k === "status" && get(k) === "on")).length;
  const view = get("view") === "list" ? "list" : "grid";

  const chips: { k: string; label: string }[] = [];
  if (get("q")) chips.push({ k: "q", label: `«${get("q")}»` });
  if (get("brand")) chips.push({ k: "brand", label: brands.find((b) => b.slug === get("brand"))?.name ?? get("brand") });
  if (get("body")) chips.push({ k: "body", label: get("body") });
  if (get("fuel")) chips.push({ k: "fuel", label: fuels.find((f) => f.id === get("fuel"))?.label ?? get("fuel") });
  if (get("price")) chips.push({ k: "price", label: prices.find((p) => p.id === get("price"))?.label ?? "" });
  if (get("power")) chips.push({ k: "power", label: powers.find((p) => p.id === get("power"))?.label ?? "" });
  if (get("status") && get("status") !== "on") chips.push({ k: "status", label: get("status") === "all" ? "Усі статуси" : "Архів" });

  const Group = ({ title, children: c }: { title: string; children: ReactNode }) => (
    <fieldset className="border-t border-line pt-5 first:border-0 first:pt-0">
      <legend className="label !mb-3">{title}</legend>
      {c}
    </fieldset>
  );

  const panel = (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          push({ q: q.trim() || null });
        }}
        className="relative"
      >
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Назва моделі…" className="input !pl-11" aria-label="Пошук за назвою" />
      </form>
      <Group title="Марка">
        <select className="select" value={get("brand")} onChange={(e) => push({ brand: e.target.value || null })} aria-label="Марка">
          <option value="">Усі марки</option>
          {brands.map((b) => (<option key={b.slug} value={b.slug}>{b.name}</option>))}
        </select>
      </Group>
      <Group title="Тип кузова">
        <div className="flex flex-wrap gap-2">
          {bodies.map((b) => (<button key={b.id} type="button" className="chip capitalize" aria-pressed={get("body") === b.id} onClick={() => toggle("body", b.id)}>{b.label}</button>))}
        </div>
      </Group>
      <Group title="Ціна">
        <div className="space-y-1">
          {prices.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-semibold transition hover:bg-paper">
              <input type="checkbox" className="check" checked={get("price") === p.id} onChange={() => toggle("price", p.id)} /> {p.label}
            </label>
          ))}
        </div>
      </Group>
      <Group title="Паливо">
        <div className="flex flex-wrap gap-2">
          {fuels.map((f) => (<button key={f.id} type="button" className="chip" aria-pressed={get("fuel") === f.id} onClick={() => toggle("fuel", f.id)}>{f.label}</button>))}
        </div>
      </Group>
      <Group title="Потужність">
        <div className="flex flex-wrap gap-2">
          {powers.map((p) => (<button key={p.id} type="button" className="chip" aria-pressed={get("power") === p.id} onClick={() => toggle("power", p.id)}>{p.label}</button>))}
        </div>
      </Group>
      <Group title="Наявність">
        <div className="grid grid-cols-3 gap-1 rounded-full bg-paper p-1">
          {[["on", "Продаються"], ["archive", "Архів"], ["all", "Усі"]].map(([id, l]) => {
            const on = (get("status") || "on") === id;
            return (<button key={id} type="button" onClick={() => push({ status: id === "on" ? null : id })} aria-pressed={on} className={`h-9 rounded-full text-xs font-bold transition ${on ? "bg-ink text-white shadow-soft" : "text-muted hover:text-ink"}`}>{l}</button>);
          })}
        </div>
      </Group>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5 hide-scroll">
          <div className="mb-5 flex items-center justify-between">
            <p className="display flex items-center gap-2 text-base"><SlidersHorizontal size={18} className="text-ember" /> Фільтри</p>
            {activeCount > 0 && <button type="button" onClick={() => start(() => router.push(path, { scroll: false }))} className="text-xs font-bold text-ember-600 hover:underline">Скинути</button>}
          </div>
          {panel}
        </div>
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-ink/50 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div className={`absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[32px] bg-white shadow-lift transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-y-0" : "translate-y-full"}`}>
          <div className="flex items-center justify-between px-5 pb-2 pt-5">
            <p className="display text-lg">Фільтри</p>
            <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full bg-paper" aria-label="Закрити"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-3">{panel}</div>
          <div className="flex gap-2 border-t border-line p-4">
            <button className="btn btn-outline flex-1" onClick={() => { setOpen(false); start(() => router.push(path, { scroll: false })); }}>Скинути</button>
            <button className="btn btn-primary flex-[2]" onClick={() => setOpen(false)}>Показати {total}</button>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-dark btn-sm lg:hidden">
            <ListFilter size={16} /> Фільтри{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-ember text-[11px]">{activeCount}</span>}
          </button>
          <p className="text-sm font-bold text-muted"><span className="text-ink">{total}</span> {pending ? "…" : "авто"}</p>
          <div className="ml-auto flex items-center gap-2">
            <label className="sr-only" htmlFor="sort">Сортування</label>
            <select id="sort" className="select !h-10 !w-auto !rounded-full !pr-9 text-sm font-semibold" value={get("sort") || "popular"} onChange={(e) => push({ sort: e.target.value === "popular" ? null : e.target.value })}>
              {sorts.map((s) => (<option key={s.id} value={s.id}>{s.label}</option>))}
            </select>
            <div className="flex rounded-full border border-line bg-white p-1" role="group" aria-label="Вигляд каталогу">
              <button type="button" aria-label="Плитка" aria-pressed={view === "grid"} onClick={() => push({ view: null }) } className={`grid size-8 place-items-center rounded-full transition ${view === "grid" ? "bg-ink text-white" : "text-muted"}`}><LayoutGrid size={16} /></button>
              <button type="button" aria-label="Список" aria-pressed={view === "list"} onClick={() => push({ view: "list" })} className={`grid size-8 place-items-center rounded-full transition ${view === "list" ? "bg-ink text-white" : "text-muted"}`}><Rows3 size={16} /></button>
            </div>
          </div>
        </div>
        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button key={c.k} type="button" onClick={() => push({ [c.k]: null })} className="pop chip is-on !h-8 capitalize">{c.label} <X size={13} /></button>
            ))}
          </div>
        )}
        <div className={`transition-all duration-300 ${pending ? "pointer-events-none translate-y-1 opacity-50" : ""}`}>{children}</div>
      </div>
    </div>
  );
}
