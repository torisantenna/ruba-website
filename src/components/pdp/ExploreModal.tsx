"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useEffect, useRef, useState } from "react";
import { explore as exploreContent, outcomes as outcomesContent, study as studyContent, type OutcomeKey } from "@/content/pdp";
import { useT } from "@/i18n";
import { CloseIcon, StarIcon } from "@/components/icons";
import { FaceAreas } from "./FaceAreas";
import { SampleFlag } from "@/components/ui/SampleFlag";

/**
 * "Personalize Your Care Exploration" — Figma 3872:44636 et al. 1220 × 730, r24, bg #f7e6db.
 * Tabs: 42px pills (active #3a2b23 / white text, idle #fcfaf8 / #383838).
 * Result bar: 13px gradient (176°, #c2a792 → #855435) drawn to scale (value ÷ largest value).
 */
const CLOSE_MS = 200;
/** Result bar lengths exactly as drawn in Figma (px at the 413px max; 3872:46189, 44636, 44680, 44727, 44774, 44821). */
const BAR_W: Record<OutcomeKey, number> = { hydration: 413, elasticity: 202, texture: 329, eye: 409, chin: 286, smile: 383 };

export function ExploreModal({ open, initial = "hydration", onClose }: { open: boolean; initial?: OutcomeKey; onClose: () => void }) {
  const { L, t: tr } = useT();
  const explore = L(exploreContent);
  const outcomes = L(outcomesContent);
  const study = L(studyContent);
  const [active, setActive] = useState<OutcomeKey>(initial);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  // `mounted` keeps the dialog in the DOM through the 200ms close fade; `shown` drives the transition.
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) setActive(initial);
  }, [initial, open]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      // Two frames so the initial (hidden) styles are painted before transitioning in.
      let r2 = 0;
      const r1 = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setShown(true))));
      return () => {
        cancelAnimationFrame(r1);
        cancelAnimationFrame(r2);
      };
    }
    setShown(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setMounted(false), reduce ? 0 : CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    // Lock background scroll without moving the page: overflow:hidden keeps scrollY as is,
    // and the scrollbar gap is padded so the layout does not jump.
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    const y = window.scrollY;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>("button:not([tabindex='-1']), a[href]");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      if (window.scrollY !== y) window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      lastFocus.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-espresso/45 p-3 backdrop-blur-sm transition-opacity motion-reduce:transition-none md:p-6 ${
        shown ? "opacity-100 duration-[250ms] ease-out" : "opacity-0 duration-200 ease-in-out"
      }`}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="explore-title"
        onClick={(e) => e.stopPropagation()}
        className={`relative max-h-[94dvh] w-full max-w-[1220px] overflow-y-auto overscroll-contain rounded-[24px] bg-[#f7e6db] p-6 text-heading transition-[opacity,transform] motion-reduce:transform-none motion-reduce:transition-none md:p-[54px] md:pt-[50px] ${
          shown ? "scale-100 opacity-100 duration-[250ms] ease-out" : "scale-[0.98] opacity-0 duration-200 ease-in-out"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          data-autofocus
          aria-label={tr("Close")}
          className="sticky top-0 z-10 float-right -mr-2 -mt-2 grid size-[42px] place-items-center rounded-full bg-white/70 text-heading lg:absolute lg:right-[42px] lg:top-[35px] lg:m-0 lg:bg-white/50"
        >
          <CloseIcon className="size-[18px]" />
        </button>
        <h2 id="explore-title" className="pr-12 text-[28px] font-semibold leading-tight md:text-[42px]">
          {explore.title}
        </h2>
        <p className="mt-2 text-[16px] md:text-[20px]">{explore.subtitle}</p>

        <div className="mt-6 grid gap-8 md:mt-[24px] lg:grid-cols-[540px_1fr] lg:gap-[30px]">
          <div className="relative aspect-[540/367] overflow-hidden rounded-[16px] bg-[linear-gradient(124deg,#f7e1d5_0%,#cbad9d_100%)]">
            <Image src={explore.image} alt={tr("Model with smooth, hydrated skin")} fill sizes="540px" className="object-cover" />
            <FaceAreas active={active} onSelect={setActive} outcomes={outcomes} t={tr} />
          </div>
          {/* All six results share one grid cell: the active one fades in while the previous fades out,
              so the dialog keeps the height of the tallest result and never jumps between tabs. */}
          <div className="grid lg:pt-[18px]">
            {explore.tabs.map((tab) => {
              const o = outcomes.find((x) => x.key === tab.key)!;
              const isActive = tab.key === active;
              return (
                <div
                  key={tab.key}
                  role="tabpanel"
                  id={`explore-${tab.key}`}
                  aria-labelledby={`tab-${tab.key}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`col-start-1 row-start-1 min-w-0 text-[#4f2a17] transition-opacity duration-[220ms] ease-in-out motion-reduce:transition-none ${
                    isActive ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <h3 className="text-[22px] font-semibold leading-normal md:text-[24px]">{tab.heading}</h3>
                  <p className="mt-2 text-[12px] leading-[1.6]">{tab.conditionLead}</p>
                  <p className="text-[16px] font-medium leading-[1.6]">{explore.condition}</p>

                  <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 leading-normal">
                    <span className="text-[22px] font-semibold md:text-[24px]">{tab.metric}</span>
                    <span className="text-[16px] font-normal">{tr("(After 4 Weeks of Use)")}</span>
                  </p>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="h-[12.96px] min-w-0 max-w-[413px] flex-1" aria-hidden>
                      <div
                        className="h-full rounded-full bg-[linear-gradient(176.33deg,#c2a792_0%,#855435_100%)] transition-[width] duration-700 ease-[var(--ease-premium)]"
                        style={{ width: isActive ? `${(BAR_W[tab.key] / 413) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-[28px] font-semibold leading-normal md:text-[32px]">
                      {o.sign}
                      {o.value}%
                    </span>
                  </div>

                  {"voice" in tab && tab.voice ? (
                    <div className="mt-8">
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 leading-normal">
                        <span className="text-[22px] font-semibold md:text-[24px]">{tr("Real Customer Voices")}</span>
                        <span className="flex items-center text-[16px] font-normal text-[#392c28]">
                          <StarIcon filled={false} className="size-6" />
                          5.0
                        </span>
                      </p>
                      <p className="mt-4 text-[16px] font-normal leading-[1.6]">
                        {tab.voice.map((v, i) => (v.b ? <strong key={i} className="font-bold">{v.t}</strong> : <span key={i}>{v.t}</span>))}
                      </p>
                      <SampleFlag className="mt-2" />
                    </div>
                  ) : (
                    <figure className="mt-6 max-w-[412px]">
                      <div className="relative">
                        <Image src={tab.strip!} alt={`${tr("Before and after 4 weeks")}: ${tab.metric}`} width={412} height={89} className="h-auto w-full" />
                        <span className="absolute -top-[30px] left-0 rounded-full bg-cream px-5 py-[5px] text-[12px] font-semibold">{tr("BEFORE")}</span>
                        <span className="absolute -top-[30px] left-[52%] rounded-full bg-ink-soft px-5 py-[5px] text-[12px] font-semibold text-white">
                          {tr("AFTER 4 WEEKS")}
                        </span>
                      </div>
                      <figcaption className="mt-2 text-[12px] font-semibold">{tab.stripCaption}</figcaption>
                    </figure>
                  )}
                
                </div>
              );
            })}
          </div>
        </div>

        <div role="tablist" aria-label={tr("Facial area")} className="mt-8 flex flex-wrap justify-center gap-3 md:mt-[33px] md:gap-4">
          {explore.tabs.map((t) => (
            <button
              key={t.key}
              id={`tab-${t.key}`}
              role="tab"
              aria-selected={t.key === active}
              aria-controls={`explore-${t.key}`}
              onClick={() => setActive(t.key)}
              // One line always: width follows the label (min = Figma's 167px pill), so long labels such as
              // "Under-Chin Area" / "下巴下方" never wrap; on narrow screens whole pills move to the next row.
              className={`inline-flex h-[42px] min-w-[140px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-6 text-[15px] font-semibold leading-none tracking-normal transition-colors md:min-w-[167px] md:text-[16px] ${
                t.key === active ? "bg-ink-soft text-white" : "bg-[#fcfaf8] text-[#383838] hover:bg-white"
              }`}
            >
              {t.tab}
            </button>
          ))}
        </div>
        <div className="mt-6 space-y-2 text-center text-[10px] text-[#484140]">
          <p>{study.modal.join("  |  ")}</p>
          <p>{study.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
