import Link from "next/link";
import { ArrowRight, Search } from "@/components/icons";

export const metadata = { title: "Сторінку не знайдено" };

export default function NotFound() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="display text-[clamp(6rem,22vw,14rem)] leading-none text-ink/10">404</p>
        <h1 className="display -mt-10 text-3xl sm:text-4xl">Тут дорога закінчилась</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">Сторінку переміщено або адресу введено з помилкою. Спробуйте пошук або поверніться до каталогу.</p>
        <form action="/search" className="mx-auto mt-8 flex max-w-md gap-2">
          <input name="q" className="input" placeholder="Що шукаєте?" aria-label="Пошуковий запит" />
          <button className="btn btn-dark btn-icon" aria-label="Шукати"><Search size={18} /></button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">На головну <ArrowRight size={18} className="arrow" /></Link>
          <Link href="/catalogue/newcars/selection.html" className="btn btn-outline">Каталог авто</Link>
        </div>
      </div>
    </section>
  );
}
