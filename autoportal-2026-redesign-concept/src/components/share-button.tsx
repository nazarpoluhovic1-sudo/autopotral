"use client";

import { useState } from "react";
import { Check, Share2 } from "@/components/icons";

export function ShareButton({ title, label = "Поділитися" }: { title: string; label?: string }) {
  const [done, setDone] = useState(false);
  const click = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }
    } catch {
      /* cancelled */
    }
  };
  return (
    <button type="button" onClick={click} className="btn btn-outline">
      {done ? <Check size={18} /> : <Share2 size={18} />} {done ? "Посилання скопійовано" : label}
    </button>
  );
}
