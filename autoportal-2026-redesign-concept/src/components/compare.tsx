"use client";

import Link from "next/link";
import { useCallback, useSyncExternalStore } from "react";
import { Check, Plus, Scale, X, ArrowRight } from "@/components/icons";

type Item = { slug: string; title: string; img: string | null };
const KEY = "ap_compare_v1";
const EVT = "ap-compare";
const MAX = 4;
const EMPTY: Item[] = [];
let cache: { raw: string | null; value: Item[] } = { raw: null, value: EMPTY };

function read(): Item[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as Item[]) : EMPTY;
    value = Array.isArray(parsed) ? parsed.slice(0, MAX) : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(items: Item[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useCompare() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((it: Item) => {
    const cur = read();
    if (cur.some((x) => x.slug === it.slug)) write(cur.filter((x) => x.slug !== it.slug));
    else if (cur.length < MAX) write([...cur, it]);
  }, []);
  const remove = useCallback((slug: string) => write(read().filter((x) => x.slug !== slug)), []);
  const clear = useCallback(() => write([]), []);
  return { items, toggle, remove, clear, full: items.length >= MAX };
}

export function CompareButton({ item, variant = "icon" }: { item: Item; variant?: "icon" | "full" }) {
  const { items, toggle, full } = useCompare();
  const on = items.some((x) => x.slug === item.slug);
  const disabled = !on && full;
  const label = on ? "Прибрати з порівняння" : disabled ? "Максимум 4 авто" : "Додати до порівняння";
  if (variant === "full")
    return (
      <button type="button" onClick={() => toggle(item)} disabled={disabled} className={`btn ${on ? "btn-dark" : "btn-outline"}`} aria-pressed={on}>
        {on ? <Check size={18} /> : <Scale size={18} />}
        {on ? "У порівнянні" : "Порівняти"}
      </button>
    );
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      disabled={disabled}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-full backdrop-blur transition-all duration-300 ${on ? "bg-ink text-white" : "bg-white/90 text-ink hover:bg-white hover:scale-110"} disabled:opacity-40`}
    >
      {on ? <Check size={16} /> : <Scale size={16} />}
    </button>
  );
}

export function CompareBar() {
  const { items, remove, clear } = useCompare();
  if (!items.length) return null;
  const href = `/catalogue/newcars/compare.html?m=${items.map((i) => i.slug).join(",")}`;
  return (
    <div className="pop fixed inset-x-0 bottom-3 z-40 mx-auto w-[min(720px,calc(100%-24px))] rounded-3xl bg-ink p-2.5 pl-4 text-white shadow-lift">
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-sm font-bold sm:flex">
          <Scale size={18} className="text-ember" /> Порівняння
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{items.length}/4</span>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto hide-scroll">
          {items.map((i) => (
            <div key={i.slug} className="group relative flex shrink-0 items-center gap-2 rounded-2xl bg-white/10 py-1 pl-1 pr-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {i.img ? <img src={i.img} alt="" className="h-9 w-12 rounded-xl object-cover" /> : <div className="h-9 w-12 rounded-xl bg-white/10" />}
              <span className="max-w-[110px] truncate text-xs font-semibold">{i.title}</span>
              <button type="button" onClick={() => remove(i.slug)} aria-label={`Прибрати ${i.title}`} className="grid size-5 place-items-center rounded-full bg-white/15 transition hover:bg-ember">
                <X size={12} />
              </button>
            </div>
          ))}
          {items.length < 4 && (
            <Link href="/catalogue/newcars/selection.html" className="flex h-11 shrink-0 items-center gap-1 rounded-2xl border border-dashed border-white/25 px-3 text-xs font-semibold text-white/70 transition hover:text-white">
              <Plus size={14} /> додати
            </Link>
          )}
        </div>
        <button type="button" onClick={clear} className="hidden text-xs font-semibold text-white/60 hover:text-white sm:block">
          Очистити
        </button>
        <Link href={href} className={`btn btn-primary btn-sm ${items.length < 2 ? "pointer-events-none opacity-50" : ""}`} aria-disabled={items.length < 2}>
          Порівняти <ArrowRight size={16} className="arrow" />
        </Link>
      </div>
    </div>
  );
}

export function CompareHeaderLink() {
  const { items } = useCompare();
  return (
    <Link href={items.length ? `/catalogue/newcars/compare.html?m=${items.map((i) => i.slug).join(",")}` : "/catalogue/newcars/compare.html"} className="relative grid size-11 place-items-center rounded-full transition hover:bg-black/5" aria-label="Порівняння">
      <Scale size={20} />
      {items.length > 0 && <span className="absolute right-1 top-1 grid size-[18px] place-items-center rounded-full bg-ember text-[10px] font-extrabold text-white">{items.length}</span>}
    </Link>
  );
}
