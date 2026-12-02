"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, Camera } from "@/components/icons";

export function Gallery({ photos, alt, total }: { photos: string[]; alt: string; total?: number }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const n = photos.length;

  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, go]);

  useEffect(() => {
    const el = strip.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [i]);

  if (!n)
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-[28px] bg-paper-2 text-muted">
        <Camera size={40} />
      </div>
    );

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touch.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touch.current == null) return;
      const dx = e.changedTouches[0].clientX - touch.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touch.current = null;
    },
  };

  return (
    <div>
      <div className="group relative overflow-hidden rounded-[28px] bg-ink shadow-soft" {...swipe}>
        <div className="flex aspect-[16/10] transition-transform duration-700 ease-[var(--ease-out-expo)] md:aspect-[16/9.2]" style={{ transform: `translateX(-${i * 100}%)` }}>
          {photos.map((p, idx) => (
            <button key={p} type="button" onClick={() => setOpen(true)} className="relative h-full w-full flex-none cursor-zoom-in" aria-label="Відкрити фото на весь екран">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt={`${alt} — фото ${idx + 1}`} className="h-full w-full object-cover" loading={idx < 2 ? "eager" : "lazy"} fetchPriority={idx === 0 ? "high" : undefined} draggable={false} />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Попереднє фото" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-100 shadow-soft transition hover:scale-110 md:opacity-0 md:group-hover:opacity-100">
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Наступне фото" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-100 shadow-soft transition hover:scale-110 md:opacity-0 md:group-hover:opacity-100">
              <ChevronRight size={22} />
            </button>
          </>
        )}
        <div className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-bold text-white">
          <span className="badge"><Camera size={13} /> {i + 1} / {n}{total && total > n ? ` · всього ${total}` : ""}</span>
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-label="На весь екран" className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-white/90 text-ink transition hover:scale-110">
          <Maximize2 size={18} />
        </button>
      </div>

      {n > 1 && (
        <div ref={strip} className="hide-scroll mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, idx) => (
            <button key={p} type="button" onClick={() => setI(idx)} aria-label={`Фото ${idx + 1}`} aria-current={idx === i} className={`relative h-16 w-24 flex-none overflow-hidden rounded-2xl transition-all duration-300 md:h-[72px] md:w-28 ${idx === i ? "ring-2 ring-ember ring-offset-2 ring-offset-paper" : "opacity-60 hover:opacity-100"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Галерея" className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm" style={{ animation: "fade-in .25s both" }} {...swipe}>
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm font-bold">{alt} · {i + 1} / {n}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Закрити" className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
              <X size={22} />
            </button>
          </div>
          <div className="relative flex-1" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={photos[i]} src={photos[i]} alt={`${alt} — фото ${i + 1}`} className="pop absolute inset-0 m-auto max-h-full max-w-full object-contain p-2" />
            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Попереднє" className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30">
                  <ChevronLeft size={26} />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Наступне" className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30">
                  <ChevronRight size={26} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
