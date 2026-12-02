import { BadgeCheck, Heart, MessagesSquare, Logo } from "@/components/icons";
import Link from "next/link";

export function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="wrap grid gap-6 py-10 lg:grid-cols-2 lg:py-16">
      <div className="noise relative hidden overflow-hidden rounded-[40px] bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-20 top-0 size-96 rounded-full bg-ember/30 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-20 right-0 size-80 rounded-full bg-sky/25 blur-[110px]" />
        <Link href="/" className="relative flex items-center gap-3"><Logo size={40} /><span className="display text-xl">autoportal<span className="text-ember">.ua</span></span></Link>
        <div className="relative">
          <p className="display text-4xl leading-tight">Усе про авто — в одному кабінеті</p>
          <ul className="mt-8 space-y-4 text-white/75">
            {[{ i: <Heart size={20} />, t: "Зберігайте обрані моделі" }, { i: <MessagesSquare size={20} />, t: "Діліться досвідом власника" }, { i: <BadgeCheck size={20} />, t: "Керуйте своїми відгуками" }].map((x) => (<li key={x.t} className="flex items-center gap-3 font-semibold"><span className="grid size-10 place-items-center rounded-xl bg-white/10 text-ember">{x.i}</span>{x.t}</li>))}
          </ul>
        </div>
      </div>
      <div className="card mx-auto w-full max-w-xl self-center p-7 sm:p-11">
        <h1 className="display text-3xl">{title}</h1>
        <p className="mb-8 mt-2 text-muted">{sub}</p>
        {children}
      </div>
    </section>
  );
}
