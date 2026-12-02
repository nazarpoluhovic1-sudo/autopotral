"use client";

import { useTransition } from "react";
import { Trash2 } from "@/components/icons";
import { deleteReviewAction } from "@/app/actions";

export function DeleteReview({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => confirm("Видалити відгук?") && start(() => deleteReviewAction(id))} className="btn btn-ghost btn-sm absolute right-5 top-5 !text-red-600" aria-label="Видалити відгук">
      <Trash2 size={15} /> Видалити
    </button>
  );
}
