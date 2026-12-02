"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap grid min-h-[50vh] place-items-center py-20 text-center">
      <div>
        <h1 className="display text-3xl">Щось пішло не так</h1>
        <p className="mt-3 text-muted">Не вдалося завантажити сторінку. Спробуйте ще раз за мить.</p>
        <button onClick={reset} className="btn btn-primary mt-6">Спробувати знову</button>
      </div>
    </section>
  );
}
