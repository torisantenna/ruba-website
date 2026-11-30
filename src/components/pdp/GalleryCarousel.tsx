"use client";

import Image from "@/components/ui/ResponsiveImage";
import { gallery as galleryContent } from "@/content/pdp";
import { useT } from "@/i18n";
import { useCarousel } from "@/lib/useCarousel";
import { useEffect, useRef, useState, type PointerEvent } from "react";

/**
 * Explore RUBA button tones — sampled from Figma 4030:26153 (light) and 3872:44875 (dark).
 * Static class strings chosen from banner data, so the colour is fixed at render: no flash on load.
 */
const EXPLORE_TONE = {
  light:
    "border-[#ffdcc4] bg-[linear-gradient(160deg,#ffe5d4_0%,#feb780_100%)] text-[#4f2a17] focus-visible:outline-[#4f2a17]",
  dark: "border-[#865435] bg-[linear-gradient(160deg,#bd9f8b_0%,#8c5e3f_100%)] text-white focus-visible:outline-white",
} as const;

const AUTOPLAY_MS = 4000;
const BTN =
  "h-10 items-center gap-6 rounded-full border px-5 text-[11px] font-semibold transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2";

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
  const slides = [{ src: gallery.main.src, alt: gallery.main.alt }, ...gallery.slides];
  const c = useCarousel(slides.length, { autoplay: AUTOPLAY_MS, paused });
  const onPromo = c.index === 0;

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
    if (!el || c.index === 0 || drag.current) return;
    const li = el.children[c.index - 1] as HTMLElement | undefined;
    if (!li) return;
    const left = li.offsetLeft;
    const right = left + li.offsetWidth;
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) el.scrollTo({ left, behavior: "smooth" });
  }, [c.index]);
  const tone = EXPLORE_TONE[gallery.main.buttonTone];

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

        {/* Explore RUBA lives on the promo banner only, so it never covers the other slides' copy. */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onExplore}
          tabIndex={onPromo ? 0 : -1}
          aria-hidden={!onPromo}
          style={{ right: gallery.main.buttonPos.right, bottom: gallery.main.buttonPos.bottom }}
          className={`absolute hidden min-[480px]:flex ${BTN} ${tone} transition-opacity duration-[400ms] ${
            onPromo ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {gallery.badge} <span aria-hidden>→</span>
        </button>

        <button
          type="button"
          onClick={c.togglePlay}
          aria-label={c.playing ? t("Pause slideshow") : t("Play slideshow")}
          className="absolute left-3 top-3 grid size-8 place-items-center rounded-full bg-white/70 text-heading backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-heading"
        >
          {c.playing ? (
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
          )}
        </button>
      </div>

      {/* Below 480px the banner is too small to hold the button clear of its badge: show it under the image.
          `invisible` (not removed) on other slides so the thumbnails never jump. */}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onExplore}
        tabIndex={onPromo ? 0 : -1}
        aria-hidden={!onPromo}
        className={`mt-3 ml-auto flex w-fit min-[480px]:hidden ${BTN} ${tone} ${onPromo ? "" : "invisible"}`}
      >
        {gallery.badge} <span aria-hidden>→</span>
      </button>

      {/* Thumbnail strip: horizontal scroll-snap carousel of the six intro slides at their own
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
        {gallery.slides.map((s, i) => {
          const active = c.index === i + 1;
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
                  c.go(i + 1);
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
