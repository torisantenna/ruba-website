"use client";

import Image from "@/components/ui/ResponsiveImage";
import { gallery as galleryContent } from "@/content/pdp";
import { useT } from "@/i18n";
import { useCarousel } from "@/lib/useCarousel";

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

      <ul className="mt-6 grid grid-cols-6 gap-2 md:gap-3" aria-label={t("Product highlights")}>
        {gallery.slides.map((s, i) => {
          const active = c.index === i + 1;
          return (
            <li key={s.src}>
              <button
                type="button"
                onClick={() => c.go(i + 1)}
                aria-label={s.alt}
                aria-current={active ? "true" : undefined}
                className={`block aspect-square w-full overflow-hidden ring-inset transition-[box-shadow,opacity] duration-200 ${
                  active ? "ring-2 ring-[#855435]" : "ring-0 hover:opacity-80"
                }`}
              >
                <Image src={s.src} alt="" width={144} height={144} sizes="(min-width: 1024px) 96px, 16vw" className="size-full object-cover" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
