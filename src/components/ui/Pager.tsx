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
  playing,
  onTogglePlay,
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
  /** Optional autoplay control (rendered only when `onTogglePlay` is given). */
  playing?: boolean;
  onTogglePlay?: () => void;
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
      {onTogglePlay && (
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? `Pause ${label} autoplay` : `Play ${label} autoplay`}
          aria-pressed={!playing}
          className={`grid size-5 place-items-center opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 ${
            tone === "dark" ? "text-espresso" : "text-cream"
          }`}
        >
          <PlayPauseGlyph playing={Boolean(playing)} />
        </button>
      )}
      {arrows && (
        <button type="button" onClick={onNext} aria-label={`Next ${label} slide`} className="grid size-8 place-items-center text-espresso">
          <ChevronRight />
        </button>
      )}
    </div>
  );
}

/** 10px pause / play glyph for carousel autoplay controls. */
export function PlayPauseGlyph({ playing, size = 10 }: { playing: boolean; size?: number }) {
  return playing ? (
    <svg aria-hidden width={size} height={size} viewBox="0 0 10 10" fill="currentColor">
      <rect x="1.5" y="1" width="2.4" height="8" rx="0.6" />
      <rect x="6.1" y="1" width="2.4" height="8" rx="0.6" />
    </svg>
  ) : (
    <svg aria-hidden width={size} height={size} viewBox="0 0 10 10" fill="currentColor">
      <path d="M2.2 1.2v7.6a.5.5 0 0 0 .76.43l6.1-3.8a.5.5 0 0 0 0-.86l-6.1-3.8a.5.5 0 0 0-.76.43Z" />
    </svg>
  );
}
