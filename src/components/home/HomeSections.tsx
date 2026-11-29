"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { home } from "@/content/home";
import { faqAnswerPending, faqs, homeFaqMap } from "@/content/faq";
import { findProduct } from "@/data/products";
import { formatPrice } from "@/config/markets";
import { useStore } from "@/lib/store";
import { useCarousel } from "@/lib/useCarousel";
import { Pager } from "@/components/ui/Pager";
import { ChevronDown, PlayIcon, QuoteIcon, StarIcon } from "@/components/icons";
import { SampleFlag } from "@/components/ui/SampleFlag";

/* ───────── 1. Hero — Figma 3872:43904, 1440 × 730 ───────── */
export function HomeHero() {
  const { hero } = home;
  return (
    <section aria-labelledby="hero-title" className="relative isolate h-[620px] overflow-hidden md:h-[730px]">
      <Image
        src={hero.image.src}
        alt={hero.image.alt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-[62%_center] md:object-center"
      />
      {/* gradient is part of the source render; this extra layer only helps small-screen legibility */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent from-50% to-hero-shade/50 md:hidden" />
      <div className="mx-auto flex h-full max-w-[1440px] items-end px-6 pb-14 md:px-[125px] md:pb-[98px]">
        <div className="text-cream">
          <h1 id="hero-title" className="font-display text-[40px] font-semibold leading-[1.1] md:text-[64px] md:leading-normal">
            {hero.title}
          </h1>
          <p className="mt-2 text-[18px] leading-[1.55] md:text-[24px]">{hero.subtitle}</p>
        </div>
        <Link
          href={hero.deviceCard.href}
          className="group ml-auto hidden h-[246px] w-[242px] shrink-0 flex-col items-center justify-center gap-[5px] rounded-[16px] border border-white/25 bg-gradient-to-b from-[rgb(35_29_25/0.1)] to-[rgb(137_114_97/0.1)] backdrop-blur-[6px] transition-transform duration-500 hover:-translate-y-1 lg:flex xl:mr-[-13px]"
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
    </section>
  );
}

/* ───────── 2. Device carousel — bg #b98c76, 486 tall ───────── */
export function DeviceIntro() {
  const { device } = home;
  const c = useCarousel(device.slides.length, { autoplay: 5000 });
  return (
    <section aria-roledescription="carousel" aria-label="RUBA device" className="bg-rose" {...c.bind}>
      <div className="container-site grid items-center gap-10 py-14 md:py-[77px] lg:grid-cols-[626px_1fr] lg:gap-12">
        <div className="relative aspect-[626/307] overflow-hidden rounded-[16px]" aria-live="polite">
          {device.slides.map((s, i) => (
            <Image
              key={s.src}
              src={s.src}
              alt={s.alt}
              fill
              sizes="(min-width: 1024px) 626px, 100vw"
              aria-hidden={i !== c.index}
              className={`object-cover transition-opacity duration-700 ${i === c.index ? "opacity-100" : "opacity-0"}`}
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
          <ul className="mt-2 text-[18px] leading-[1.55] md:text-[20px]" aria-label="Six skin concerns tested">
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
      />
    </section>
  );
}

/* ───────── 3. RUBA in everyday life ───────── */
export function EverydayLife() {
  const { everyday } = home;
  const c = useCarousel(everyday.slides.length);
  return (
    <section aria-labelledby="everyday-title" className="bg-ivory">
      <div className="container-site grid gap-10 py-16 md:py-[72px] lg:grid-cols-[1fr_697px] lg:gap-0">
        <div className="flex flex-col justify-between lg:pb-[46px]">
          <div className="flex items-center gap-6 text-[16px]" aria-hidden>
            <span className="text-point">{everyday.eyebrow}</span>
            <span className="h-px w-[119px] bg-point/60" />
            <span className="flex gap-4 text-point/60">
              {everyday.counter.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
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
        <div aria-roledescription="carousel" aria-label="Everyday moments" {...c.bind}>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2" aria-live="polite">
            {everyday.slides[c.index].map((card) => (
              <article
                key={card.title}
                className="group relative aspect-[332/412] overflow-hidden rounded-[16px] text-cream"
              >
                <Image
                  src={card.src}
                  alt=""
                  fill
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
                    <br />
                    {card.text[1]}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <Pager
            className="mt-5 justify-center sm:-ml-[3px]"
            count={everyday.slides.length}
            index={c.index}
            onPrev={c.prev}
            onNext={c.next}
            onSelect={c.go}
            label="everyday moments"
          />
        </div>
      </div>
    </section>
  );
}

/* ───────── 4. Find your routine — bg #ab8c7d ───────── */
export function KitLineup() {
  const { kits } = home;
  const { market } = useStore();
  return (
    <section aria-labelledby="kits-title" className="bg-taupe">
      <div className="container-site py-16 md:pb-[83px] md:pt-[83px]">
        <div className="text-cream">
          <h2 id="kits-title" className="font-display text-[36px] font-semibold leading-[1.3] md:text-[52px]">
            {kits.title}
          </h2>
          <p className="mt-2 text-[18px] md:text-[24px]">{kits.subtitle}</p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 md:gap-8 lg:grid-cols-4">
          {kits.items.map((k) => {
            // Home cards always show US kits (the design's market); price follows the US catalogue.
            const p = findProduct("us", k.slug);
            return (
              <li key={k.slug}>
                <Link
                  href={`/shop/${k.slug}`}
                  className="group block overflow-hidden rounded-[8px] bg-cream transition-shadow duration-300 hover:shadow-[0_10px_30px_rgb(60_48_44/0.18)]"
                >
                  <div className="relative aspect-[281/269] overflow-hidden">
                    <Image
                      src={k.src}
                      alt={k.alt}
                      fill
                      sizes="(min-width: 1024px) 281px, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2 px-[17px] pb-[19px] pt-[19px] text-ink-soft">
                    <span className="text-[18px] leading-[1.3] md:text-[24px]">{k.name}</span>
                    {p && market.code === "us" && (
                      <span className="text-[16px] font-medium leading-[1.3] md:text-[20px]">{formatPrice(p.price, market)}</span>
                    )}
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
  const { results } = home;
  const c = useCarousel(results.slides.length);
  const s = results.slides[c.index];
  return (
    <section aria-labelledby="results-title" className="bg-ivory" {...c.bind}>
      <div className="container-site pt-16 md:pt-[72px]">
        <h2 id="results-title" className="font-display text-[32px] font-semibold leading-[1.3] text-heading md:text-[42px]">
          {results.title}
        </h2>
        <p className="mt-4 text-[18px] text-heading md:text-[24px]">{results.subtitle}</p>

        <div
          className="mt-8 grid items-center gap-8 md:mt-[34px] lg:grid-cols-[626px_1fr] lg:gap-[54px]"
          aria-roledescription="carousel"
          aria-label="Clinical before and after"
          aria-live="polite"
        >
          <figure className="relative grid grid-cols-2 overflow-hidden rounded-[16px]">
            <Image src={s.before} alt={`Before: ${s.alt}`} width={313} height={327} className="h-auto w-full" />
            <Image src={s.after} alt={`After 4 weeks: ${s.alt}`} width={313} height={327} className="h-auto w-full" />
            <figcaption className="contents">
              <span className="absolute bottom-4 left-[25%] -translate-x-1/2 rounded-full bg-cream px-5 py-[5px] text-[12px] font-semibold text-heading">
                BEFORE
              </span>
              <span className="absolute bottom-4 left-[75%] -translate-x-1/2 rounded-full bg-ink-soft px-5 py-[5px] text-[12px] font-semibold text-white">
                AFTER 4 WEEKS
              </span>
            </figcaption>
          </figure>
          <div className="text-heading">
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
        />
      </div>
    </section>
  );
}

/* ───────── 6. Real stories ───────── */
export function RealStories() {
  const { stories } = home;
  return (
    <section aria-labelledby="stories-title" className="bg-ivory">
      <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 pt-24 lg:grid-cols-[348px_minmax(0,1fr)] lg:gap-8 lg:pt-[166px]">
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
        <ul className="grid gap-8 md:grid-cols-2 lg:gap-[24px]">
          {stories.reviews.map((r, i) => (
            <li key={i} className="flex gap-4 sm:gap-6">
              <div className="relative aspect-[208/281] w-[44%] shrink-0 overflow-hidden rounded-[16px] bg-sand sm:h-[281px] sm:w-[208px]">
                <Image src={r.src} alt="Customer wearing RUBA patches" fill sizes="208px" className="object-cover" />
              </div>
              <figure className="flex min-w-0 flex-1 flex-col sm:w-[153px] sm:flex-none justify-center pt-[13px]">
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
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section aria-labelledby="faq-title" className="bg-ivory">
      <div className="container-site pb-20 pt-20 md:pb-[72px] md:pt-[72px]">
        <h2 id="faq-title" className="font-display text-[34px] font-semibold text-heading md:text-[42px]">
          {home.faq.title}
        </h2>
        <div className="mt-8 flex flex-col gap-[21px]">
          {home.faq.categories.map((cat) => {
            const isOpen = open === cat;
            const items = faqs.filter((f) => homeFaqMap[cat].includes(f.category));
            const panelId = `faq-${cat.toLowerCase()}`;
            return (
              <div key={cat} className="rounded-[20px] border border-muted px-[25px]">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : cat)}
                    className="flex h-[76px] w-full items-center justify-between pl-[7px] text-left text-[22px] font-medium leading-[35px] text-heading md:text-[25px]"
                  >
                    {cat}
                    <ChevronDown className={`shrink-0 text-black transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-label={cat}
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
                            {f.question}
                          </Link>
                        </li>
                      ))}
                      {items.length === 0 && <li className="text-[15px] text-muted">{faqAnswerPending}</li>}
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
