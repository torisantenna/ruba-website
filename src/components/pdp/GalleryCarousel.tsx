"use client";

import Image from "@/components/ui/ResponsiveImage";
import { gallery as galleryContent } from "@/content/pdp";
import { useT } from "@/i18n";
import { useCarousel } from "@/lib/useCarousel";
import { useEffect, useRef, useState, type PointerEvent } from "react";

/**
 * Explore RUBA button — Figma 4030:26153 (light) / 3872:44875 (dark), 149×40.
 * Double border: a 0.74px outer pill stroke, a ~2.3px transparent gap, then the filled inner pill
 * (x2.35 y2.22, 144.3×35.5). Gradients run top-left → bottom-right as in Figma.
 */
const EXPLORE_TONE = {
  light: { stroke: ["#ffeadf", "#ffb174"], fill: ["#ffeadf", "#ffb174", 1], text: "text-[#4f2a17] focus-visible:outline-[#4f2a17]" },
  dark: { stroke: ["#855435", "#855435"], fill: ["#c2a792", "#855435", 0.9], text: "text-white focus-visible:outline-white" },
} as const;

function ExploreButton({ tone, label, onClick }: { tone: keyof typeof EXPLORE_TONE; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onClick}
      className="group relative block h-10 w-[149px] rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {(["light", "dark"] as const).map((k) => {
        const v = EXPLORE_TONE[k];
        return (
          <svg
            key={k}
            viewBox="0 0 149 40"
            aria-hidden
            className={`absolute inset-0 size-full overflow-visible transition-opacity duration-[400ms] ease-in-out motion-reduce:transition-none ${
              tone === k ? "opacity-100" : "opacity-0"
            }`}
          >
            <defs>
              <linearGradient id={`exp-s-${k}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={v.stroke[0]} />
                <stop offset="1" stopColor={v.stroke[1]} />
              </linearGradient>
              <linearGradient id={`exp-f-${k}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={v.fill[0]} />
                <stop offset="1" stopColor={v.fill[1]} stopOpacity={v.fill[2]} />
              </linearGradient>
            </defs>
            <rect x="0.37" y="0.37" width="148.26" height="39.26" rx="19.63" fill="none" stroke={`url(#exp-s-${k})`} strokeWidth="0.74" />
            <rect x="2.35" y="2.22" width="144.3" height="35.5" rx="17.75" fill={`url(#exp-f-${k})`} className="transition-[filter] duration-200 group-hover:brightness-[1.04]" />
          </svg>
        );
      })}
      <span
        className={`relative flex w-[107.2px] items-center justify-between pl-5 text-[11.5px] font-semibold leading-none md:text-[10.36px] transition-colors duration-[400ms] ${EXPLORE_TONE[tone].text}`}
        style={{ boxSizing: "content-box" }}
      >
        {label}
        <svg viewBox="0 0 10 6.66" className="h-[6.66px] w-[10px]" aria-hidden>
          <path d="M0 3.33h9.3M6.6.5l2.9 2.83L6.6 6.16" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

const AUTOPLAY_MS = 4000;

/**
 * Product detail gallery — promo banner (slide 0) followed by the six product introduction
 * slides. Reuses the site's `useCarousel` (one timer, loops, swipe, arrow keys, pauses on
 * hover / keyboard focus / off-screen / hidden tab / reduced motion) and crossfades 400ms.
 * Every slide shares the banner's 624:453 box and is `object-contain`, so nothing is cropped
 * and the layout never moves. All slides are mounted up front so each change is preloaded.
 */
export function GalleryCarousel({ onExplore, paused }: { onExplore: () => void; paused: boolean }) {
  const { L, t } = useT();
  const gallery = L(galleryContent);
  const slides = [{ src: gallery.main.src, alt: gallery.main.alt, tone: gallery.main.tone }, ...gallery.slides];
  const c = useCarousel(slides.length, { autoplay: AUTOPLAY_MS, paused });

  // Thumbnail strip — mouse drag-to-scroll (touch and trackpads scroll natively).
  const stripRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const dragMoved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const onStripDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !stripRef.current) return;
    drag.current = { x: e.clientX, left: stripRef.current.scrollLeft };
    dragMoved.current = false;
  };
  const onStripMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    const el = stripRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!dragMoved.current && Math.abs(dx) > 5) {
      dragMoved.current = true;
      setDragging(true);
      el.setPointerCapture(e.pointerId);
    }
    if (dragMoved.current) el.scrollLeft = d.left - dx;
  };
  const onStripUp = () => {
    drag.current = null;
    setDragging(false); // snap re-engages and settles on the nearest thumbnail
    window.setTimeout(() => (dragMoved.current = false), 0); // swallow the click that ends a drag
  };

  // Keep the active thumbnail in view when the banner changes (strip only — never the page).
  useEffect(() => {
    const el = stripRef.current;
    if (!el || drag.current) return;
    const li = el.children[c.index] as HTMLElement | undefined;
    if (!li) return;
    const left = li.offsetLeft;
    const right = left + li.offsetWidth;
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) el.scrollTo({ left, behavior: "smooth" });
  }, [c.index]);

  return (
    <div {...c.bind} role="region" aria-roledescription="carousel" aria-label={t("Product images")}>
      <div className="relative aspect-[624/453] overflow-hidden bg-[#f3e3d8]">
        {slides.map((s, i) => (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}`}
            aria-hidden={i !== c.index}
            className={`absolute inset-0 transition-opacity duration-[400ms] ease-in-out motion-reduce:transition-none ${
              i === c.index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              fill
              priority={i === 0}
              loading="eager"
              sizes="(min-width: 1024px) 625px, 100vw"
              className="object-contain"
            />
          </div>
        ))}

        {/* Explore RUBA: one overlay above all slides (never crossfades with them), fixed at the
            Figma spot; only its tone follows the current slide. */}
        <div className="absolute z-10" style={{ right: gallery.buttonPos.right, bottom: gallery.buttonPos.bottom }}>
          <ExploreButton tone={slides[c.index].tone} label={gallery.badge} onClick={onExplore} />
        </div>

        <button
          type="button"
          onClick={c.togglePlay}
          aria-label={c.playing ? t("Pause slideshow") : t("Play slideshow")}
          className="absolute left-3 top-3 z-10 grid size-8 place-items-center rounded-full after:absolute after:-inset-1.5 after:content-[''] lg:after:hidden rounded-full bg-white/70 text-heading backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-heading"
        >
          {c.playing ? (
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
          )}
        </button>
      </div>

      {/* Thumbnail strip: horizontal scroll-snap carousel of all 7 slides (promo + six intro) at their own
          624:453 ratio (no crop). Drag (mouse), trackpad and swipe only scroll the strip; only a
          click/tap selects. The strip follows the main banner so the active thumb stays in view. */}
      <ul
        ref={stripRef}
        aria-label={t("Product highlights")}
        className={`relative mt-6 flex gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none snap-none" : "cursor-grab snap-x snap-mandatory scroll-smooth"
        }`}
        onPointerDown={onStripDown}
        onPointerMove={onStripMove}
        onPointerUp={onStripUp}
        onPointerCancel={onStripUp}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        {slides.map((s, i) => {
          const active = c.index === i;
          return (
            <li key={s.src} className="w-[40%] shrink-0 snap-start sm:w-[30%] lg:w-[27%]">
              <button
                type="button"
                draggable={false}
                onClick={(e) => {
                  if (dragMoved.current) {
                    e.preventDefault();
                    return;
                  }
                  c.go(i);
                }}
                aria-label={s.alt}
                aria-current={active ? "true" : undefined}
                className={`block aspect-[624/453] w-full overflow-hidden ring-inset transition-[box-shadow,opacity] duration-200 ${
                  active ? "ring-2 ring-[#855435]" : "ring-0 hover:opacity-80"
                }`}
              >
                <Image src={s.src} alt="" width={624} height={453} draggable={false} sizes="(min-width: 1024px) 170px, 40vw" className="pointer-events-none size-full object-cover" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
