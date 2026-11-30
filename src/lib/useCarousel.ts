"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Carousel state — the single source of truth for one carousel's active slide.
 *
 * - prev / next / go(i) with infinite looping
 * - optional autoplay: ONE timeout per carousel, restarted whenever the index changes
 *   (so manual navigation resets the timer and timers never stack)
 * - autoplay pauses while: hovered · focus inside · user pressed pause · section off-screen
 *   (IntersectionObserver) · browser tab hidden · `prefers-reduced-motion` (until the user
 *   explicitly presses play)
 * - arrow-key and touch-swipe navigation
 *
 * Spread `bind` on the carousel root (it carries the ref used for viewport detection).
 */
export function useCarousel(
  count: number,
  { autoplay = 0, paused: externalPause = false }: { autoplay?: number; paused?: boolean } = {},
) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchX = useRef<number | null>(null);
  const [node, setNode] = useState<HTMLElement | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  // prefers-reduced-motion: autoplay starts paused; the user can still press play.
  useEffect(() => {
    if (!autoplay || typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setUserPaused(true);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [autoplay]);

  // Browser tab visibility
  useEffect(() => {
    if (!autoplay) return;
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [autoplay]);

  // Viewport visibility
  useEffect(() => {
    if (!autoplay || !node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(node);
    return () => io.disconnect();
  }, [autoplay, node]);

  const playing = Boolean(autoplay) && count > 1 && !userPaused && !externalPause;
  const running = playing && !hovered && !focused && inView && tabVisible;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), autoplay);
    return () => window.clearTimeout(t);
  }, [running, index, autoplay, count]);

  const togglePlay = useCallback(() => setUserPaused((p) => !p), []);

  const bind = {
    ref: setNode,
    // Real mouse hover only: a touch tap fires an emulated mouseenter but never a mouseleave,
    // which used to leave the carousel paused for good on phones and tablets.
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setHovered(true);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setHovered(false);
    },
    // Pause for KEYBOARD focus only — a mouse click on an arrow/dot should not freeze autoplay.
    onFocus: (e: React.FocusEvent) => {
      const t = e.target as HTMLElement;
      if (typeof t.matches === "function" && t.matches(":focus-visible")) setFocused(true);
    },
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    },
    onTouchStart: (e: React.TouchEvent) => {
      touchX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
      touchX.current = null;
    },
  };

  return { index, go, next, prev, bind, playing, running, togglePlay, reducedMotion };
}
