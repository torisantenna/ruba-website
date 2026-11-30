"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { useT } from "@/i18n";

type Anchor = { label: string; href: string };

/**
 * Technology "On this page" section nav — Figma 3872:46269 (capsule, 2px #dcd0c5, radius 999),
 * 3872:46254 (active pill 51px tall, 165° #c2a792 → #855435) and texts 3872:46297/46299/46298
 * (DM Sans 16, active Medium white / inactive Regular #786857).
 *
 * Every button keeps identical padding, and the active gradient is a fading layer inside it,
 * so switching never changes size or position. Clicking smooth-scrolls to the section; manual
 * scrolling updates the active button. Not to be confused with the DEVICE / PATCH / CONTACT
 * controls inside the Product Structure explorer.
 */
export function SectionNav({ anchors }: { anchors: readonly Anchor[] }) {
  const { t } = useT();
  const [active, setActive] = useState(anchors[0]?.href ?? "");
  const lockUntil = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Scroll spy: the active section is the last one whose top has passed 40% of the viewport.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (Date.now() < lockUntil.current) return;
      const line = window.innerHeight * 0.4;
      let current = anchors[0]?.href ?? "";
      for (const a of anchors) {
        const el = document.getElementById(a.href.slice(1));
        if (el && el.getBoundingClientRect().top <= line) current = a.href;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [anchors]);

  // On narrow screens the capsule scrolls horizontally — keep the active button in view.
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector<HTMLElement>(`[data-href="${active}"]`);
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const go = useCallback((e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    setActive(href);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Hold the clicked state while the smooth scroll passes the other sections.
    lockUntil.current = Date.now() + (reduce ? 100 : 900);
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", href);
  }, []);

  return (
    <nav aria-label={t("On this page")} className="container-site mt-10 flex justify-center">
      <ul
        ref={listRef}
        className="flex w-full max-w-full justify-between rounded-[999px] border-2 border-[#dcd0c5] bg-white p-[3px] md:w-auto md:overflow-x-auto md:p-[4px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {anchors.map((a) => {
          const on = active === a.href;
          return (
            <li key={a.href} className="min-w-0 flex-1 min-[431px]:flex-auto md:flex-none md:shrink-0">
              <a
                href={a.href}
                data-href={a.href}
                aria-current={on ? "location" : undefined}
                onClick={(e) => go(e, a.href)}
                className={`relative isolate flex min-h-[44px] items-center justify-center rounded-[999px] px-[clamp(6px,1.8vw,14px)] py-1 font-sans text-[clamp(11.5px,3.1vw,13px)] [text-wrap:balance] min-[431px]:whitespace-nowrap leading-[1.2] md:h-[51px] md:min-h-0 md:whitespace-nowrap md:py-0 md:leading-normal transition-colors duration-[250ms] ease-[var(--ease-premium)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#855435] md:h-[51px] md:px-[20px] md:text-[16px] ${
                  on ? "font-medium text-white" : "font-normal text-[#786857] hover:text-[#5a4a3b]"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute inset-0 -z-10 rounded-[999px] bg-[linear-gradient(165deg,#c2a792_0%,#855435_100%)] transition-opacity duration-[250ms] ease-[var(--ease-premium)] ${
                    on ? "opacity-100" : "opacity-0"
                  }`}
                />
                {/* Invisible Medium copy reserves the active width, so the weight change never shifts layout. */}
                <span className="grid">
                  <span aria-hidden className="invisible col-start-1 row-start-1 font-medium">
                    {a.label}
                  </span>
                  <span className="col-start-1 row-start-1 text-center">{a.label}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
