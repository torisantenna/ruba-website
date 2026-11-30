"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { howToUse as h } from "@/content/support";
import { useT } from "@/i18n";

type Tab = (typeof h.tabs)[number]["key"];
const KEYS = h.tabs.map((t) => t.key) as Tab[];
const DEFAULT_TAB: Tab = "apply";
/** Each half of the cross-fade (out, then in) — ~250ms in total. */
const FADE_MS = 125;

const isTab = (v: string): v is Tab => (KEYS as string[]).includes(v);

/**
 * How to Use — Figma frames 3872:49580 (How to Apply) / 49644 (Care & Maintenance) / 49694 (Getting Started)
 * are three states of one page: a stationary hero banner + pill tab bar, with the content below switching.
 *
 * All three panels stay in the DOM (inactive ones `hidden`), so switching never refetches anything,
 * images stay decoded and the page never reloads. The selected tab is mirrored to the URL hash with
 * `history.replaceState`, which does not scroll.
 */
export function HowToUse() {
  const { L, t: tr } = useT();
  const hL = L(h);
  /** Tab whose button is highlighted (updates instantly on click). */
  const [tab, setTab] = useState<Tab>(DEFAULT_TAB);
  /** Panel currently rendered (follows `tab` after the fade-out). */
  const [shown, setShown] = useState<Tab>(DEFAULT_TAB);
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Bumped on every switch so callbacks from an interrupted switch become no-ops. */
  const seq = useRef(0);
  const panelsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});

  // Deep links (#apply / #care / #start) — applied instantly, without animation.
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isTab(hash)) {
        seq.current++;
        setTab(hash);
        setShown(hash);
        setFading(false);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const select = useCallback(
    (k: Tab) => {
      if (k === tab) return;
      const id = ++seq.current;
      setTab(k);
      history.replaceState(null, "", `#${k}`);
      if (timer.current) clearTimeout(timer.current);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const box = panelsRef.current;
      // Hold the current height while panels swap so a shorter panel can't yank the scroll position.
      if (box) box.style.minHeight = `${box.offsetHeight}px`;
      const release = () =>
        requestAnimationFrame(() => {
          if (box && id === seq.current) box.style.minHeight = "";
        });

      if (reduce) {
        setShown(k);
        setFading(false);
        release();
        return;
      }
      // Fade the current panel out, swap while invisible, then fade the new one in on the next frames.
      setFading(true);
      timer.current = setTimeout(() => {
        if (id !== seq.current) return;
        setShown(k);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (id !== seq.current) return;
            setFading(false);
            release();
          }),
        );
      }, FADE_MS);
    },
    [tab],
  );

  // WAI-ARIA tabs keyboard model: ←/→ move and activate, Home/End jump to the ends.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = KEYS.indexOf(tab);
    let next: Tab | null = null;
    if (e.key === "ArrowRight") next = KEYS[(i + 1) % KEYS.length];
    else if (e.key === "ArrowLeft") next = KEYS[(i - 1 + KEYS.length) % KEYS.length];
    else if (e.key === "Home") next = KEYS[0];
    else if (e.key === "End") next = KEYS[KEYS.length - 1];
    if (!next) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const panelClass = (k: Tab) =>
    `container-site pb-24 pt-[56px] md:pb-[120px] md:pt-[72px] ${
      shown === k ? `transition-opacity duration-[125ms] ease-out ${fading ? "opacity-0" : "opacity-100"}` : ""
    }`;

  return (
    <>
      {/* Hero banner — Figma 3872:49581 (1440 × 584) + title block 3872:49582. Stationary across tabs. */}
      <section className="relative isolate flex h-[440px] items-end overflow-hidden md:h-auto md:aspect-[1440/584]">
        <Image src={hL.hero} alt={hL.heroAlt} fill priority sizes="100vw" className="-z-10 object-cover object-[60%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-hero-shade/45 via-hero-shade/10 to-transparent" />
        <div className="container-site pb-12 text-white md:pb-[70px]">
          <h1 className="font-display text-[44px] font-semibold leading-[1.1] md:text-[64px] md:leading-[80px]">{hL.title}</h1>
          <p className="mt-2 text-[18px] leading-[1.55] md:text-[24px]">{hL.subtitle}</p>
        </div>
      </section>

      {/* Pill tab bar — Figma 3872:49586. Fixed order and position; only the active styling moves.
          Mobile: three equal columns so every pill is always visible (no horizontal scrolling). */}
      <div className="container-site mt-10 md:mt-[64px]">
        <div role="tablist" aria-label={tr("How to use RUBA")} className="mx-auto grid max-w-[420px] grid-cols-3 gap-2 md:flex md:w-max md:max-w-none md:justify-center md:gap-4 lg:gap-[32px]">
          {hL.tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                ref={(el) => {
                  tabRefs.current[t.key] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={active}
                aria-controls={`panel-${t.key}`}
                tabIndex={active ? 0 : -1}
                onClick={() => select(t.key)}
                onKeyDown={onKeyDown}
                className={`min-h-[48px] touch-manipulation rounded-full border px-2 text-[13px] font-medium leading-[1.2] md:h-[51px] md:min-h-0 md:shrink-0 md:whitespace-nowrap transition-[background-color,color,border-color,filter] duration-300 md:px-[28px] lg:px-[50px] md:text-[16px] md:leading-normal ${
                  active
                    ? "border-transparent bg-[linear-gradient(165.76deg,#c2a792_0%,#855435_100%)] text-white"
                    : "border-[#a88c77] bg-transparent text-[#a88c77] hover:bg-[#a88c77]/[0.08] hover:text-[#855435]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={panelsRef}>
        <div id="panel-apply" role="tabpanel" aria-labelledby="tab-apply" tabIndex={0} hidden={shown !== "apply"} className={panelClass("apply")}>
          <div className="mx-auto max-w-[760px] text-center">
            <h2 className="font-display text-[32px] font-semibold text-heading md:text-[52px]">{hL.apply.title}</h2>
            <p className="mt-4 text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{hL.apply.text}</p>
          </div>
          <ol className="mt-14 space-y-12 md:mt-[90px] md:space-y-[62px]">
            {hL.apply.steps.map((s) => (
              <li key={s.n} className="grid items-center gap-6 rounded-[24px] bg-cream p-6 lg:grid-cols-[1fr_556px] lg:gap-10 md:p-[40px] md:pl-[76px]">
                <div>
                  <p className="text-[16px] font-medium text-point md:text-[20px]">{s.n}</p>
                  <h3 className="font-display mt-2 text-[26px] font-semibold text-heading md:text-[32px]">{s.title}</h3>
                  {s.text.map((p) => (
                    <p key={p} className="mt-3 max-w-[460px] text-[16px] leading-[1.6] text-text-2 md:text-[18px]">
                      {p}
                    </p>
                  ))}
                  {"tag" in s && s.tag && <span className="mt-4 inline-block rounded-full bg-[#ead9cd] px-4 py-1.5 text-[14px] text-text">{s.tag}</span>}
                </div>
                <Image src={s.image} alt="" width={556} height={270} className="h-auto w-full rounded-[16px]" />
              </li>
            ))}
          </ol>
        </div>

        <div id="panel-care" role="tabpanel" aria-labelledby="tab-care" tabIndex={0} hidden={shown !== "care"} className={panelClass("care")}>
          <div className="grid items-center gap-8 lg:grid-cols-[292px_1fr_292px]">
            <Image src={hL.care.side[0]} alt={tr("RUBA storage case open with a cloth")} width={292} height={310} className="hidden h-auto w-full rounded-[16px] lg:block" />
            <div className="text-center">
              <h2 className="font-display text-[32px] font-semibold leading-[1.2] text-heading md:text-[52px]">
                {hL.care.title[0]}
                <br />
                {hL.care.title[1]}
              </h2>
              <p className="mx-auto mt-6 max-w-[480px] text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{hL.care.text}</p>
            </div>
            <Image src={hL.care.side[1]} alt={tr("Wiping a RUBA module with a cloth")} width={292} height={310} className="hidden h-auto w-full rounded-[16px] lg:mt-[86px] lg:block" />
          </div>
          <ul className="mt-16 grid grid-cols-2 gap-x-[clamp(10px,3.2vw,80px)] gap-y-14 md:mt-[80px] md:gap-x-[80px]">
            {hL.care.items.map((c) => (
              <li key={c.title}>
                <Image src={c.image} alt="" width={569} height={307} className="h-auto w-full rounded-[16px]" />
                <h3 className="font-display mt-[clamp(12px,4vw,32px)] text-[clamp(15px,4.6vw,26px)] font-semibold leading-tight text-heading md:mt-8 md:text-[32px] md:leading-normal">{c.title}</h3>
                <p className="mt-2 max-w-[460px] text-[clamp(11.5px,3.3vw,16px)] leading-[1.55] text-text-2 md:text-[20px] md:leading-[1.6]">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div id="panel-start" role="tabpanel" aria-labelledby="tab-start" tabIndex={0} hidden={shown !== "start"} className={panelClass("start")}>
          <div className="grid gap-8 lg:grid-cols-[492px_1fr] lg:gap-[64px]">
            <Image src={hL.start.hero} alt={tr("Model touching her cheek")} width={492} height={594} className="h-auto w-full rounded-[16px]" />
            <div className="lg:pt-[65px]">
              <h2 className="font-display text-[32px] font-semibold text-heading md:text-[52px]">{hL.start.title}</h2>
              <p className="mt-4 max-w-[420px] text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{hL.start.text}</p>
              <div className="mt-10 grid grid-cols-2 gap-4 md:mt-[60px] md:gap-[30px]">
                {hL.start.side.map((src, i) => (
                  <Image key={src} src={src} alt={i === 0 ? "Opening a RUBA patch sachet" : "RUBA device, patches and cradle on a vanity"} width={399} height={270} className="h-auto w-full rounded-[16px]" />
                ))}
              </div>
            </div>
          </div>
          <ol className="mt-16 space-y-8 md:mt-[110px] md:space-y-[107px]">
            {hL.start.steps.map((s) => (
              <li key={s.title} className="grid items-center gap-6 lg:grid-cols-[556px_1fr] lg:gap-[56px]">
                <Image src={s.image} alt="" width={556} height={240} className="h-auto w-full rounded-[16px]" />
                <div>
                  <h3 className="font-display text-[24px] font-semibold text-heading md:text-[32px]">{s.title}</h3>
                  <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-text-2 md:text-[20px]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
