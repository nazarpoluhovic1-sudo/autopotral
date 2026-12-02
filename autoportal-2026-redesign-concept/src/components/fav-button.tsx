"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "@/components/icons";
import { toggleFavoriteAction } from "@/app/actions";

export function FavButton({ slug, initial, variant = "icon" }: { slug: string; initial: boolean; variant?: "icon" | "full" }) {
  const [on, setOn] = useOptimistic(initial, (_s, next: boolean) => next);
  const [pending, start] = useTransition();
  const router = useRouter();
  const path = usePathname();

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    start(async () => {
      setOn(!on);
      const r = await toggleFavoriteAction(slug);
      if (r.login) router.push(`/login.html?next=${encodeURIComponent(path)}`);
      else router.refresh();
    });
  };

  if (variant === "full")
    return (
      <button type="button" onClick={click} disabled={pending} aria-pressed={on} className={`btn ${on ? "btn-primary" : "btn-outline"}`}>
        <Heart size={18} fill={on ? "currentColor" : "none"} />
        {on ? "В обраному" : "В обране"}
      </button>
    );
  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? "Прибрати з обраного" : "Додати в обране"}
      title={on ? "Прибрати з обраного" : "Додати в обране"}
      className={`grid size-9 place-items-center rounded-full backdrop-blur transition-all duration-300 hover:scale-110 ${on ? "bg-ember text-white" : "bg-white/90 text-ink hover:bg-white"}`}
    >
      <Heart size={16} fill={on ? "currentColor" : "none"} className={on ? "scale-110" : ""} />
    </button>
  );
}
