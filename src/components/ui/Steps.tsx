/** Cart → Checkout → Complete breadcrumb (Figma 04 Cart / 05 Checkout headers). */
export function Steps({ current }: { current: "Cart" | "Checkout" | "Complete" }) {
  const steps = ["Cart", "Checkout", "Complete"] as const;
  return (
    <ol className="flex items-center gap-2 text-[13px] text-text-2" aria-label="Checkout progress">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span aria-current={s === current ? "step" : undefined} className={s === current ? "font-semibold text-heading" : ""}>
            {s}
          </span>
          {i < steps.length - 1 && <span aria-hidden>→</span>}
        </li>
      ))}
    </ol>
  );
}
