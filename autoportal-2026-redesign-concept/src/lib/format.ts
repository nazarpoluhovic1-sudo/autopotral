export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const nf = (n: number) => new Intl.NumberFormat("uk-UA").format(n).replace(/\u00a0/g, " ");

export function money(n: number | null | undefined, cur = "$") {
  return n == null ? "—" : `${nf(n)} ${cur}`;
}

export function priceRange(min: number | null, max: number | null) {
  if (!min) return null;
  if (!max || max === min) return money(min);
  return `${nf(min)} – ${nf(max)} $`;
}

const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

export function dateUa(d: Date | string | null | undefined) {
  if (!d) return "";
  const x = new Date(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()} р.`;
}

export function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

export const modelHref = (slug: string) => `/newcars/${slug}.html`;
export const brandHref = (slug: string) => `/newcars/${slug}.html`;
export const catalogHref = (params: Record<string, string | number | undefined | null> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  const s = sp.toString();
  return `/catalogue/newcars/selection.html${s ? `?${s}` : ""}`;
};

export const FUEL_LABEL: Record<string, string> = {
  "Електрика": "Електро",
  "Електрика/бензин": "Гібрид",
  "Газ/бензин": "Газ/бензин",
};
export const fuelLabel = (f: string) => FUEL_LABEL[f] ?? f;

export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function toQuery(base: string, params: Record<string, string | number | undefined | null>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}

export const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
