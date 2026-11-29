import { ChevronLeft, ChevronRight } from "@/components/icons";

/**
 * Carousel controls — Figma "Frame 1597881090": 14px chevrons + 5px dots, 13px pitch, 8px gap.
 * `tone` switches between dark (on light bg) and light (on rose bg, frame 1597881085 dots).
 */
export function Pager({
  count,
  index,
  onPrev,
  onNext,
  onSelect,
  label,
  tone = "dark",
  arrows = true,
  className = "",
}: {
  count: number;
  index: number;
  onPrev?: () => void;
  onNext?: () => void;
  onSelect: (i: number) => void;
  label: string;
  tone?: "dark" | "light";
  arrows?: boolean;
  className?: string;
}) {
  const on = tone === "dark" ? "bg-espresso" : "bg-cream";
  const off = tone === "dark" ? "bg-espresso/25" : "bg-cream/45";
  return (
    <div className={`flex items-center gap-2 ${className}`} role="group" aria-label={`${label} slides`}>
      {arrows && (
        <button type="button" onClick={onPrev} aria-label={`Previous ${label} slide`} className="grid size-8 place-items-center text-espresso">
          <ChevronLeft />
        </button>
      )}
      <div className={`flex items-center ${tone === "dark" ? "gap-2" : "gap-2"}`}>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to ${label} slide ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => onSelect(i)}
            className="grid size-5 place-items-center"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${i === index ? on : off} ${
                tone === "dark" ? "size-[5px]" : "size-2"
              }`}
            />
          </button>
        ))}
      </div>
      {arrows && (
        <button type="button" onClick={onNext} aria-label={`Next ${label} slide`} className="grid size-8 place-items-center text-espresso">
          <ChevronRight />
        </button>
      )}
    </div>
  );
}
