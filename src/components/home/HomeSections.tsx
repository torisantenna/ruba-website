"use client";

import Image from "@/components/ui/ResponsiveImage";
import { BrDesktop } from "@/components/ui/BrDesktop";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { home } from "@/content/home";
import { faqAnswerPending, faqs, homeFaqMap } from "@/content/faq";
import { homeProductsFor } from "@/data/products";
import { shopCopy } from "@/content/shop";
import { formatPrice } from "@/config/markets";
import { useStore } from "@/lib/store";
import { useT } from "@/i18n";
import { useCarousel } from "@/lib/useCarousel";
import { Pager, PlayPauseGlyph } from "@/components/ui/Pager";
import { ChevronDown, PlayIcon, QuoteIcon, StarIcon } from "@/components/icons";
import { SampleFlag } from "@/components/ui/SampleFlag";

/* ───────── 1. Hero — Figma 3872:43904, 1440 × 730 ───────── */
export function HomeHero() {
  const { L, t, f } = useT();
  const { hero } = L(home);
  const slides = hero.slides;
  const c = useCarousel(slides.length, { autoplay: 5000 });
  // Cross-fade without a blank frame: the incoming slide fades in ABOVE the outgoing one,
  // which stays fully opaque underneath until the fade completes.
  const [shown, setShown] = useState({ current: 0, previous: 0 });
  if (shown.current !== c.index) setShown({ current: c.index, previous: shown.current });
  const s = slides[c.index];
  return (
    <section
      aria-labelledby="hero-title"
      aria-roledescription="carousel"
      className="relative isolate h-[620px] overflow-hidden md:h-auto md:aspect-[1440/730]"
      {...c.bind}
    >
      {slides.map((sl, i) => {
        const isCurrent = i === shown.current;
        const isPrevious = i === shown.previous && !isCurrent;
        return (
          <Image
            key={sl.image}
            src={sl.image}
            alt={isCurrent ? sl.alt : ""}
            aria-hidden={!isCurrent}
            fill
            priority={i === 0}
            loading={i === 0 ? undefined : "eager"}
            fetchPriority={i === 0 ? undefined : "low"}
            sizes="100vw"
            className={`object-cover ${sl.position} md:object-center transition-opacity duration-[800ms] ease-in-out motion-reduce:transition-none ${
              isCurrent ? "-z-10 opacity-100" : isPrevious ? "-z-20 opacity-100" : "-z-30 opacity-0"
            }`}
          />
        );
      })}
      {/* gradient is part of the source render; this extra layer only helps small-screen legibility */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent from-50% to-hero-shade/50 md:hidden" />
      <div className="mx-auto flex h-full max-w-[1440px] items-end px-6 pb-14 md:px-10 md:pb-14 lg:px-[125px] lg:pb-[98px]">
        <div key={c.index} className="hero-text-in text-cream" aria-live={c.running ? "off" : "polite"}>
          <h1 id="hero-title" className="font-display text-[40px] font-semibold leading-[1.1] md:text-[64px] md:leading-normal">
            {s.title}
          </h1>
          <p className="mt-2 text-[18px] leading-[1.55] md:text-[24px]">{s.subtitle}</p>
        </div>
        <Link
          href={hero.deviceCard.href}
          aria-label={`${hero.deviceCard.label} — ${t("shop all RUBA kits")}`}
          className="group ml-auto hidden h-[246px] w-[242px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[16px] border border-white/25 bg-gradient-to-b from-[rgb(35_29_25/0.1)] to-[rgb(137_114_97/0.1)] backdrop-blur-[6px] transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-white/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:flex xl:mr-[-13px]"
        >
          <Image
            src={hero.deviceCard.image}
            alt=""
            width={169}
            height={167}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="text-[24px] font-semibold tracking-[1.92px] text-white">{hero.deviceCard.label}</span>
        </Link>
      </div>
      <div
        role="group"
        aria-label={t("Hero slides")}
        className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-[2px] md:bottom-8"
      >
        {slides.map((sl, i) => (
          <button
            key={sl.image}
            type="button"
            onClick={() => c.go(i)}
            aria-label={f("Show slide {n} of {total}: {title}", { n: i + 1, total: slides.length, title: sl.title })}
            aria-current={i === c.index ? "true" : undefined}
            className="grid h-6 place-items-center px-[5px]"
          >
            <span
              className={`block h-[6px] rounded-full bg-white transition-[width,opacity] duration-500 ease-in-out ${
                i === c.index ? "w-6 opacity-100" : "w-[6px] opacity-50 hover:opacity-80"
              }`}
            />
          </button>
        ))}
        <button
          type="button"
          onClick={c.togglePlay}
          aria-label={c.playing ? t("Pause hero slideshow") : t("Play hero slideshow")}
          aria-pressed={!c.playing}
          className="ml-1 grid size-6 place-items-center text-white opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          <PlayPauseGlyph playing={c.playing} />
        </button>
      </div>
    </section>
  );
}

/* ───────── 2. Device carousel — bg #b98c76, 486 tall ───────── */
export function DeviceIntro() {
  const { L, t } = useT();
  const { device } = L(home);
  const c = useCarousel(device.slides.length, { autoplay: 5000 });
  return (
    <section aria-roledescription="carousel" aria-label={t("RUBA device")} className="bg-rose" {...c.bind}>
      <div className="container-site grid items-center gap-10 py-(--space-related) lg:grid-cols-[626px_1fr] lg:gap-12">
        <div className="relative aspect-[626/307] overflow-hidden rounded-[16px]" aria-live="polite">
          {device.slides.map((s, i) => (
            <Image
              key={s.src}
              src={s.src}
              alt={s.alt}
              fill
              sizes="(min-width: 1024px) 626px, 100vw"
              aria-hidden={i !== c.index}
              className={`object-cover transition-opacity duration-[600ms] ease-in-out motion-reduce:transition-none ${i === c.index ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
        <div className="text-cream lg:pt-[13px]">
          <p className="text-[16px] font-medium text-cream/80">{device.eyebrow}</p>
          <h2 className="font-display mt-4 text-[20px] font-semibold leading-normal md:text-[24px]">
            {device.title[0]}
            <br />
            {device.title[1]}
          </h2>
          <p className="mt-6 text-[16px]">{device.lead}</p>
          <ul className="mt-2 text-[18px] leading-[1.55] md:text-[20px]" aria-label={t("Six skin concerns tested")}>
            {device.checks.map((row) => (
              <li key={row.join()} className="flex flex-wrap gap-x-3">
                {row.map((c) => (
                  <span key={c}>✓ {c}</span>
                ))}
              </li>
            ))}
          </ul>
          <Link href={device.cta.href} className="pill mt-6 bg-ivory text-[20px] font-medium text-heading">
            {device.cta.label}
          </Link>
        </div>
      </div>
      <Pager
        className="justify-center pb-6 md:-mt-[38px] md:pb-[33px]"
        count={device.slides.length}
        index={c.index}
        onSelect={c.go}
        label="device"
        tone="light"
        arrows={false}
        playing={c.playing}
        onTogglePlay={c.togglePlay}
      />
    </section>
  );
}

/* ───────── 3. RUBA in everyday life ───────── */
/** Upper indicator geometry (Figma): 119px line, 24px gap around the line, 16px between numbers. */
const LINE_W = 119;
const NUM_W = 20.4; // rendered width of a two-digit label at 16px (measured from the original layout)
export function EverydayLife() {
  const { L, t } = useT();
  const { everyday } = L(home);
  const count = everyday.slides.length;
  // ONE source of truth for the active slide: upper indicator, track, dots, arrows, autoplay, swipe.
  const c = useCarousel(count, { autoplay: 4000 });

  // Track position: identical to the index, except that last → first slides forward onto a
  // clone of slide 1 and then snaps back without animation (seamless infinite loop).
  const [track, setTrack] = useState({ index: 0, pos: 0, animate: true });
  if (track.index !== c.index) {
    const wrapsForward = track.index === count - 1 && c.index === 0 && count > 1;
    setTrack({ index: c.index, pos: wrapsForward ? count : c.index, animate: true });
  }
  const slides = [...everyday.slides, everyday.slides[0]];

  return (
    <section aria-labelledby="everyday-title" className="bg-ivory">
      <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 py-(--space-related) xl:grid-cols-[1fr_697px] xl:gap-0">
        <div className="flex flex-col justify-between xl:pb-[46px]">
          <div className="flex items-center text-[15px] [--ew-line:44px] min-[360px]:[--ew-line:64px] sm:text-[16px] sm:[--ew-line:119px]">
            <span className="mr-4 min-w-0 text-point sm:mr-6">{everyday.eyebrow}</span>
            <div role="group" aria-label={t("Everyday moments slides")} className="contents">
              {everyday.counter.map((n, i) => {
                const active = i === c.index;
                const gap = i === 0 ? 0 : active || i - 1 === c.index ? 24 : 16;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => c.go(i)}
                    aria-label={`Go to everyday moments slide ${i + 1}`}
                    aria-current={active ? "true" : undefined}
                    style={{ width: active ? `var(--ew-line, ${LINE_W}px)` : NUM_W, marginLeft: gap } as CSSProperties}
                    className={`relative h-6 ${active ? "min-w-0 shrink" : "shrink-0"} text-point/60 transition-[width,margin] duration-[400ms] ease-in-out hover:text-point motion-reduce:transition-none`}
                  >
                    <span
                      aria-hidden
                      className={`absolute inset-y-0 left-0 flex items-center transition-opacity duration-[400ms] ease-in-out ${active ? "opacity-0" : "opacity-100"}`}
                    >
                      {n}
                    </span>
                    <span
                      aria-hidden
                      className={`absolute left-0 top-1/2 h-px w-full bg-point/60 transition-opacity duration-[400ms] ease-in-out ${active ? "opacity-100" : "opacity-0"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="text-heading">
            <h2 id="everyday-title" className="font-display text-[40px] font-semibold leading-[1.3] md:text-[52px]">
              {everyday.title[0]}
              <br />
              {everyday.title[1]}
            </h2>
            <p className="mt-2 text-[20px] font-medium md:text-[24px]">{everyday.subtitle}</p>
          </div>
        </div>
        <div aria-roledescription="carousel" aria-label={t("Everyday moments")} {...c.bind}>
          <div className="overflow-hidden" aria-live={c.running ? "off" : "polite"}>
            <div
              className={`flex ${track.animate ? "transition-transform duration-[600ms] ease-in-out" : ""} motion-reduce:transition-none`}
              style={{ transform: `translateX(-${track.pos * 100}%)` }}
              onTransitionEnd={(e) => {
                if (e.target === e.currentTarget && track.pos === count) setTrack({ index: 0, pos: 0, animate: false });
              }}
            >
              {slides.map((slide, si) => {
                const hidden = si !== track.pos;
                return (
                  <div
                    key={si}
                    aria-hidden={hidden}
                    inert={hidden}
                    className="grid w-full shrink-0 grid-cols-1 gap-8 sm:grid-cols-2"
                  >
                    {slide.map((card) => (
                      <article
                        key={card.title}
                        className="group relative aspect-[332/412] overflow-hidden rounded-[16px] text-cream"
                      >
                        <Image
                          src={card.src}
                          alt=""
                          fill
                          loading="eager"
                          sizes="(min-width: 640px) 333px, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        {!("baked" in card) && (
                          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-[46%] to-hero-shade" />
                        )}
                        <span aria-hidden className="absolute right-[20px] top-[11px] font-nav text-[30px] leading-[1.3]">
                          ↗
                        </span>
                        <PlayIcon aria-hidden className="absolute left-1/2 top-[44.6%] size-[38px] -translate-x-1/2 opacity-90" />
                        <div className="absolute inset-x-[29px] bottom-[29px]">
                          <h3 className="text-[36px] font-semibold leading-normal md:text-[42px]">{card.title}</h3>
                          <p className="mt-2 text-[16px] leading-[1.3]">
                            {card.text[0]}
                            <BrDesktop />
                            {card.text[1]}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <Pager
            className="mt-5 justify-center sm:-ml-[3px]"
            count={count}
            index={c.index}
            onPrev={c.prev}
            onNext={c.next}
            onSelect={c.go}
            label="everyday moments"
            playing={c.playing}
            onTogglePlay={c.togglePlay}
          />
        </div>
      </div>
    </section>
  );
}

/* ───────── 4. Find your routine — bg #ab8c7d ───────── */
export function KitLineup() {
  const { L } = useT();
  const { kits } = L(home);
  const { market } = useStore();
  return (
    <section aria-labelledby="kits-title" className="bg-taupe">
      <div className="container-site py-(--space-related)">
        <div className="text-cream">
          <h2 id="kits-title" className="font-display text-[36px] font-semibold leading-[1.3] md:text-[52px]">
            {kits.title}
          </h2>
          <p className="mt-2 text-[18px] md:text-[24px]">{kits.subtitle}</p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 md:gap-8 lg:grid-cols-4">
          {homeProductsFor(market.code).map((p) => {
            // Same catalogue record Shop uses for this market (name, price, currency, images, link).
            const art = p.homeArt ?? { image: p.image, hoverImage: p.hoverImage, imageAlt: p.imageAlt };
            return (
              // Keyed by market + slug so a market switch remounts the card — no image or price carries over.
              <li key={p.market + p.slug}>
                <Link
                  href={`/shop/${p.slug}`}
                  className="group block overflow-hidden rounded-[8px] bg-cream transition-shadow duration-300 hover:shadow-[0_10px_30px_rgb(60_48_44/0.18)]"
                >
                  <div className="relative aspect-[281/269] overflow-hidden">
                    <Image
                      src={art.image}
                      alt={art.imageAlt}
                      fill
                      sizes="(min-width: 1024px) 281px, 50vw"
                      className={`object-cover transition-opacity duration-[350ms] ease-in-out ${art.hoverImage ? "group-hover:opacity-0" : ""}`}
                    />
                    {/* kit composition — revealed on hover only (Tailwind v4 hover = @media (hover: hover), so never sticky on touch) */}
                    {art.hoverImage && (
                      <Image
                        src={art.hoverImage}
                        alt=""
                        aria-hidden
                        fill
                        sizes="(min-width: 1024px) 281px, 50vw"
                        className="object-cover opacity-0 transition-opacity duration-[350ms] ease-in-out group-hover:opacity-100"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 px-3 pb-4 pt-4 text-ink-soft min-[400px]:px-[17px] min-[400px]:pb-[19px] min-[400px]:pt-[19px]">
                    <span lang={market.contentLocale} className="min-w-0 text-[17px] leading-[1.3] min-[400px]:text-[18px] md:text-[24px]">{p.name}</span>
                    <span className="text-[16px] font-medium leading-[1.3] md:text-[20px]">
                      {formatPrice(p.price, market)}
                      {p.billing === "monthly" && shopCopy(market).perMonth}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────── 5. Everyday routine, visible change ───────── */
export function ResultsCarousel() {
  const { L, t } = useT();
  const { results } = L(home);
  const c = useCarousel(results.slides.length, { autoplay: 6000 });
  const s = results.slides[c.index];
  return (
    <section aria-labelledby="results-title" className="bg-ivory" {...c.bind}>
      <div className="container-site pt-(--space-related)">
        <h2 id="results-title" className="font-display text-[32px] font-semibold leading-[1.3] text-heading md:text-[42px]">
          {results.title}
        </h2>
        <p className="mt-4 text-[18px] text-heading md:text-[24px]">{results.subtitle}</p>

        <div
          className="mt-8 grid items-center gap-8 md:mt-[34px] lg:grid-cols-[626px_1fr] lg:gap-[54px]"
          aria-roledescription="carousel"
          aria-label={t("Clinical before and after")}
          aria-live={c.running ? "off" : "polite"}
        >
          <figure className="relative grid overflow-hidden rounded-[16px]">
            {/* all slides share one grid cell and cross-fade (700ms); layout size is unchanged */}
            {results.slides.map((sl, i) => (
              <div
                key={sl.before}
                aria-hidden={i !== c.index}
                className={`col-start-1 row-start-1 grid grid-cols-2 transition-opacity duration-[700ms] ease-in-out motion-reduce:transition-none ${
                  i === c.index ? "relative z-[1] opacity-100" : "opacity-0"
                }`}
              >
                <Image src={sl.before} alt={i === c.index ? `${t("BEFORE")}: ${sl.alt}` : ""} width={313} height={327} sizes="(min-width: 1024px) 313px, 50vw" className="h-auto w-full" />
                <Image src={sl.after} alt={i === c.index ? `${t("AFTER 4 WEEKS")}: ${sl.alt}` : ""} width={313} height={327} sizes="(min-width: 1024px) 313px, 50vw" className="h-auto w-full" />
              </div>
            ))}
            <figcaption className="contents">
              <span className="absolute z-[2] bottom-4 left-[25%] -translate-x-1/2 rounded-full bg-cream px-5 py-[5px] text-[12px] font-semibold text-heading">
                {t("BEFORE")}
              </span>
              <span className="absolute z-[2] bottom-4 left-[75%] -translate-x-1/2 rounded-full bg-ink-soft px-5 py-[5px] text-[12px] font-semibold text-white">
                {t("AFTER 4 WEEKS")}
              </span>
            </figcaption>
          </figure>
          <div key={c.index} className="fade-in-700 text-heading">
            <p className="text-[16px] font-medium">{s.eyebrow}</p>
            <h3 className="font-display mt-2 text-[28px] font-semibold leading-normal md:text-[36px]">{s.title}</h3>
            <p className="mt-4 text-[18px] leading-[1.55] md:text-[24px]">
              {s.text[0]}
              <br className="hidden md:block" /> {s.text[1]}
            </p>
            <Link href={results.cta.href} className="pill mt-8 bg-button-dark text-[18px] text-white md:text-[20px]">
              {results.cta.label}
            </Link>
          </div>
        </div>
        <Pager
          className="mt-[49px] justify-center lg:w-[626px]"
          count={results.slides.length}
          index={c.index}
          onPrev={c.prev}
          onNext={c.next}
          onSelect={c.go}
          label="results"
          playing={c.playing}
          onTogglePlay={c.togglePlay}
        />
      </div>
    </section>
  );
}

/* ───────── 6. Real stories ───────── */
export function RealStories() {
  const { L, t } = useT();
  const { stories } = L(home);
  return (
    <section aria-labelledby="stories-title" className="bg-ivory">
      <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 pt-(--space-major) lg:grid-cols-[348px_minmax(0,1fr)] lg:gap-8">
        <div className="flex flex-col justify-center gap-8 text-heading">
          <div>
            <h2 id="stories-title" className="font-display text-[34px] font-semibold leading-[1.3] md:text-[40px]">
              {stories.title[0]}
              <br />
              {stories.title[1]}
            </h2>
            <p className="mt-4 max-w-[280px] text-[16px]">{stories.text}</p>
          </div>
          <Link href={stories.cta.href} className="pill self-start bg-button-dark text-[18px] text-white md:text-[20px]">
            {stories.cta.label}
          </Link>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2 lg:gap-[24px]">
          {stories.reviews.map((r, i) => (
            <li key={i} className="flex gap-4 sm:gap-6">
              <div className="relative aspect-[208/281] w-[44%] shrink-0 overflow-hidden rounded-[16px] bg-sand xl:h-[281px] xl:w-[208px]">
                <Image src={r.src} alt={t("Customer wearing RUBA patches")} fill sizes="208px" className="object-cover" />
              </div>
              <figure className="flex min-w-0 flex-1 flex-col justify-center pt-[13px] xl:w-[153px] xl:flex-none">
                <QuoteIcon className="text-button-dark" />
                <blockquote className="mt-2 text-[17px] sm:text-[20px] font-medium leading-[1.3] text-ink-soft">“{r.quote}”</blockquote>
                <div className="mt-4 flex gap-[3px]" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, k) => (
                    <StarIcon key={k} className="size-[20px]" filled={k < r.rating} />
                  ))}
                </div>
                <figcaption className="mt-2">
                  <span className="block text-[20px] font-bold text-ink-soft">{r.name}</span>
                  <span className="mt-[5px] block text-[16px] text-button-dark">{r.context}</span>
                </figcaption>
                {!r.approved && <SampleFlag className="mt-2" />}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── 7. FAQ — Figma Component 7–10, 1222 × 78, border #95847b, radius 20 ───────── */
export function HomeFaq() {
  const { t } = useT();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section aria-labelledby="faq-title" className="bg-ivory">
      <div className="container-site pb-(--space-major) pt-(--space-section)">
        <h2 id="faq-title" className="font-display text-[34px] font-semibold text-heading md:text-[42px]">
          {t(home.faq.title)}
        </h2>
        <div className="mt-8 flex flex-col gap-[14px] md:gap-[21px]">
          {home.faq.categories.map((cat) => {
            const isOpen = open === cat;
            const items = faqs.filter((f) => homeFaqMap[cat].includes(f.category));
            const panelId = `faq-${cat.toLowerCase()}`;
            return (
              <div key={cat} className="rounded-[16px] border border-muted px-[18px] md:rounded-[20px] md:px-[25px]">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : cat)}
                    className="flex h-[60px] w-full items-center justify-between pl-[4px] text-left text-[17px] font-medium leading-[1.3] text-heading md:h-[76px] md:pl-[7px] md:text-[25px] md:leading-[35px]"
                  >
                    {t(cat)}
                    <ChevronDown className={`shrink-0 text-black transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-label={t(cat)}
                  className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-premium)] ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <ul className="space-y-3 pb-6 pl-[7px]">
                      {items.map((f) => (
                        <li key={f.id}>
                          <Link
                            href={`/support/faq#${f.id}`}
                            className="text-[17px] text-text hover:text-heading hover:underline"
                          >
                            {t(f.question)}
                          </Link>
                        </li>
                      ))}
                      {items.length === 0 && <li className="text-[15px] text-muted">{t(faqAnswerPending)}</li>}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
