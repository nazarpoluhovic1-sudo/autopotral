"use client";

import { useMemo, useState } from "react";
import { nf } from "@/lib/format";

const money = (n: number, c = "грн") => `${nf(Math.round(n))} ${c}`;

function Num({ label, value, onChange, step = 1, suffix, min = 0 }: { label: string; value: number; onChange: (n: number) => void; step?: number; suffix?: string; min?: number }) {
  return (
    <label className="block"><span className="label">{label}</span>
      <span className="relative block"><input type="number" inputMode="decimal" min={min} step={step} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))} className="input !pr-14" />{suffix && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">{suffix}</span>}</span>
    </label>
  );
}

function Result({ rows, total, totalLabel, note }: { rows: [string, string][]; total: string; totalLabel: string; note?: string }) {
  return (
    <div className="noise relative overflow-hidden rounded-[32px] bg-ink p-7 text-white">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-ember/30 blur-[80px]" />
      <p className="eyebrow !text-white/50">{totalLabel}</p>
      <p key={total} className="display pop mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)]">{total}</p>
      <dl className="relative mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
        {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4"><dt className="text-white/60">{k}</dt><dd className="font-extrabold">{v}</dd></div>))}
      </dl>
      {note && <p className="relative mt-5 text-xs leading-relaxed text-white/45">{note}</p>}
    </div>
  );
}

export function CreditCalc() {
  const [price, setPrice] = useState(800000);
  const [down, setDown] = useState(160000);
  const [rate, setRate] = useState(18);
  const [months, setMonths] = useState(48);
  const r = useMemo(() => {
    const loan = Math.max(0, price - down);
    const i = rate / 100 / 12;
    const pay = !months ? 0 : i === 0 ? loan / months : (loan * i) / (1 - Math.pow(1 + i, -months));
    return { loan, pay, total: pay * months, over: pay * months - loan };
  }, [price, down, rate, months]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <Num label="Вартість авто" value={price} onChange={setPrice} step={10000} suffix="грн" />
        <Num label="Перший внесок" value={down} onChange={setDown} step={10000} suffix="грн" />
        <Num label="Ставка на рік" value={rate} onChange={setRate} step={0.5} suffix="%" />
        <Num label="Строк" value={months} onChange={setMonths} step={6} suffix="міс." min={1} />
        <div className="sm:col-span-2"><label className="label" htmlFor="m">Строк: {months} міс.</label><input id="m" type="range" min={6} max={84} step={6} value={months || 6} onChange={(e) => setMonths(Number(e.target.value))} className="w-full accent-[var(--color-ember)]" /></div>
      </div>
      <Result totalLabel="Щомісячний платіж" total={money(r.pay)} rows={[["Сума кредиту", money(r.loan)], ["Усього виплат", money(r.total)], ["Переплата", money(r.over)]]} note="Ануїтетна схема: платіж однаковий щомісяця. Реальні умови банку можуть містити комісії та страхування — калькулятор їх не враховує." />
    </div>
  );
}

export function CustomsCalc() {
  const [price, setPrice] = useState(12000);
  const [fuel, setFuel] = useState<"petrol" | "diesel" | "electric" | "hybrid">("petrol");
  const [cc, setCc] = useState(2000);
  const [kwh, setKwh] = useState(60);
  const [year, setYear] = useState(new Date().getFullYear() - 5);
  const [eu, setEu] = useState(false);
  const [rate, setRate] = useState(48);
  const r = useMemo(() => {
    const age = Math.min(15, Math.max(1, new Date().getFullYear() - year - 1));
    const duty = eu ? 0 : price * 0.1;
    let excise = 0;
    if (fuel === "petrol") excise = (cc <= 3000 ? 50 : 100) * (cc / 1000) * age;
    if (fuel === "diesel") excise = (cc <= 3500 ? 75 : 150) * (cc / 1000) * age;
    if (fuel === "electric") excise = kwh * 1;
    if (fuel === "hybrid") excise = 100;
    const vat = (price + duty + excise) * 0.2;
    const total = duty + excise + vat;
    return { age, duty, excise, vat, total };
  }, [price, fuel, cc, kwh, year, eu]);
  const eur = (n: number) => `${nf(Math.round(n))} €`;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <Num label="Вартість авто" value={price} onChange={setPrice} step={500} suffix="€" />
        <Num label="Рік випуску" value={year} onChange={setYear} min={1990} suffix="р." />
        <label className="block"><span className="label">Тип двигуна</span><select className="select" value={fuel} onChange={(e) => setFuel(e.target.value as typeof fuel)}><option value="petrol">Бензин</option><option value="diesel">Дизель</option><option value="hybrid">Гібрид</option><option value="electric">Електро</option></select></label>
        {fuel === "electric" ? <Num label="Ємність батареї" value={kwh} onChange={setKwh} suffix="кВт·год" /> : fuel === "hybrid" ? <div /> : <Num label="Об’єм двигуна" value={cc} onChange={setCc} step={100} suffix="см³" />}
        <Num label="Курс євро" value={rate} onChange={setRate} step={0.5} suffix="грн" />
        <label className="flex cursor-pointer items-center gap-3 self-end rounded-2xl bg-paper px-4 py-3 text-sm font-bold"><input type="checkbox" className="switch" checked={eu} onChange={(e) => setEu(e.target.checked)} /> Авто з ЄС із сертифікатом EUR.1</label>
      </div>
      <Result totalLabel="Орієнтовне розмитнення" total={eur(r.total)} rows={[["Ввізне мито", eur(r.duty)], ["Акциз", eur(r.excise)], ["ПДВ 20%", eur(r.vat)], ["У гривнях", money(r.total * rate)], ["Разом з авто", eur(price + r.total)]]} note="Розрахунок орієнтовний. Остаточні суми визначає митниця за чинними ставками." />
    </div>
  );
}

export function RegCalc() {
  const [price, setPrice] = useState(900000);
  const [origin, setOrigin] = useState<"import" | "ua">("import");
  const r = useMemo(() => {
    const base = price / 1.2;
    const living = 3328;
    const k = base / living;
    const pct = k <= 165 ? 0.03 : k <= 290 ? 0.04 : 0.05;
    const pf = base * pct;
    const fixed = 1706;
    const bank = (pf + fixed) * 0.01;
    return { pct, pf, fixed, bank, total: pf + fixed + bank };
  }, [price, origin]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <Num label="Вартість авто" value={price} onChange={setPrice} step={10000} suffix="грн" />
        <label className="block"><span className="label">Походження авто</span><select className="select" value={origin} onChange={(e) => setOrigin(e.target.value as typeof origin)}><option value="import">Імпортне</option><option value="ua">Вітчизняне</option></select></label>
      </div>
      <Result totalLabel="Орієнтовні витрати" total={money(r.total)} rows={[[`Збір до ПФ (${Math.round(r.pct * 100)}%)`, money(r.pf)], ["Бланк, номерні знаки, послуги СЦ", money(r.fixed)], ["Комісія банку", money(r.bank)]]} note="Розрахунок орієнтовний: ставки збору до ПФ — 3%, 4% або 5% залежно від вартості авто без ПДВ. Остаточні суми визначає сервісний центр МВС." />
    </div>
  );
}
