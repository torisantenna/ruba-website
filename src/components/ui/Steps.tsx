"use client";

import { commerceCopy } from "@/content/commerce";
import { useStore } from "@/lib/store";

/** Cart → Checkout → Complete breadcrumb (Figma 04 Cart / 05 Checkout / 06 Order Complete headers). */
export function Steps({ current }: { current: "Cart" | "Checkout" | "Complete" }) {
  const { market } = useStore();
  const t = commerceCopy(market).steps;
  const steps = [
    ["Cart", t.cart],
    ["Checkout", t.checkout],
    ["Complete", t.complete],
  ] as const;
  return (
    <ol className="flex items-center gap-2 text-[13px] text-text-2" aria-label="Checkout progress">
      {steps.map(([k, label], i) => (
        <li key={k} className="flex items-center gap-2">
          <span aria-current={k === current ? "step" : undefined} className={k === current ? "font-semibold text-heading" : ""}>
            {label}
          </span>
          {i < steps.length - 1 && <span aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}
