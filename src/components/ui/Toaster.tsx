"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Toast = { id: number; message: string; href?: string; cta?: string };

/** Lightweight event-based toast so any component can confirm an action (e.g. Add to Cart). */
export function toast(message: string, opts: { href?: string; cta?: string } = {}) {
  window.dispatchEvent(new CustomEvent<Omit<Toast, "id">>("ruba:toast", { detail: { message, ...opts } }));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    let n = 0;
    const on = (e: Event) => {
      const detail = (e as CustomEvent<Omit<Toast, "id">>).detail;
      const id = ++n;
      setItems((prev) => [...prev.slice(-2), { id, ...detail }]);
      setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3800);
    };
    window.addEventListener("ruba:toast", on);
    return () => window.removeEventListener("ruba:toast", on);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-4 rounded-full bg-espresso px-6 py-3 text-[15px] text-cream shadow-nav"
        >
          <span>{t.message}</span>
          {t.href && (
            <Link href={t.href} className="font-semibold underline underline-offset-4">
              {t.cta ?? "View"}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
