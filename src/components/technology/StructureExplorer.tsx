"use client";

import Image from "next/image";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";

/**
 * Product Structure explorer — Figma 3872:46233 (default/DEVICE), 46378 (PATCH), 46523 (CONTACT).
 *
 * One interaction state (`stage`) drives the video timeline, the active button and the copy.
 * The original disassembly MP4 is scrubbed with `video.currentTime` inside requestAnimationFrame
 * (never `play()`), easing between the stage timestamps forwards and backwards.
 *
 * Input:
 *  - wheel over the visual: one deliberate gesture = one stage; trackpad inertia is swallowed;
 *    at the first/last stage the page scrolls normally in that direction.
 *  - vertical swipe over the visual (touch): swipe up = next, swipe down = previous.
 *  - DEVICE / PATCH / CONTACT of RUBA buttons, and Reset (back to stage 00, frame 0).
 *
 * Until the MP4 + timestamps are configured in `content/technology.ts`, the same controls drive
 * the existing poster images (see the note there).
 */

const S = t.structure;
type Stage = (typeof S.stages)[number];
type CopyKey = keyof typeof S.copy;

const STAGES: readonly Stage[] = S.stages;
const LAST = STAGES.length - 1;
const WHEEL_STEP_PX = 40; // accumulated delta that counts as a deliberate gesture
const GESTURE_GAP_MS = 220; // wheel events closer than this belong to the same gesture
const SWIPE_PX = 40;
const FALLBACK_LOCK_MS = 700; // poster cross-fade duration (no video)

/** Figma sets the hint and Reset in Inter (not bundled → system fallback). */
const INTER = 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif';

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const stageTimes = STAGES.map((s) => s.time);
const timesReady = stageTimes.every((v): v is number => typeof v === "number" && Number.isFinite(v));
const VIDEO_CONFIGURED = Boolean(S.video.src) && timesReady;

export function StructureExplorer() {
  const [stage, setStage] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoVisible, setVideoVisible] = useState(false);
  const [aspect, setAspect] = useState<number | null>(null);

  const useVideo = VIDEO_CONFIGURED && !videoFailed;

  const stageRef = useRef(0);
  const busyRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lockTimer = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (S.video.src && !timesReady && process.env.NODE_ENV !== "production") {
      console.warn("[StructureExplorer] video.src is set but stage timestamps are missing — run scripts/prepare-structure-video.mjs");
    }
  }, []);

  /* ---------- video loading: buffer the whole file so scrubbing never waits on the network ---------- */
  useEffect(() => {
    if (!VIDEO_CONFIGURED) return;
    let url: string | null = null;
    let cancelled = false;
    fetch(S.video.src)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.blob();
      })
      .then((b) => {
        if (cancelled) return;
        url = URL.createObjectURL(b);
        setVideoSrc(url);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(`[StructureExplorer] could not load ${S.video.src}:`, err);
        setVideoFailed(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  /* ---------- timeline tween ---------- */
  const stopTween = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const tweenTo = useCallback((target: number) => {
    const v = videoRef.current;
    if (!v) {
      busyRef.current = false;
      return;
    }
    stopTween();
    v.pause();
    const from = v.currentTime;
    const dist = Math.abs(target - from);
    // play at roughly the video's natural speed, clamped so short and long hops both feel deliberate
    const duration = reducedMotion.current ? 200 : Math.min(1600, Math.max(550, dist * 1000));
    const start = performance.now();
    busyRef.current = true;

    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const desired = from + (target - from) * easeInOutCubic(p);
      // only issue a new seek once the previous one has rendered → no backlog, no flicker
      if (!v.seeking && Math.abs(v.currentTime - desired) > 0.001) v.currentTime = desired;
      if (p < 1 || v.seeking || Math.abs(v.currentTime - target) > 0.001) {
        rafRef.current = requestAnimationFrame(frame);
      } else if (v.currentTime !== target) {
        v.currentTime = target; // land on the exact stage frame (e.g. frame 0 on Reset)
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
        v.pause();
        busyRef.current = false;
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  }, []);

  /* ---------- the single state transition used by every input ---------- */
  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(LAST, index));
      const v = videoRef.current;
      const alreadyThere = next === stageRef.current && (!useVideo || !v || Math.abs(v.currentTime - (stageTimes[next] as number)) < 0.01);
      if (alreadyThere) return;
      stageRef.current = next;
      setStage(next);
      if (useVideo && v && videoVisible) {
        tweenTo(stageTimes[next] as number);
      } else {
        busyRef.current = true;
        if (lockTimer.current) window.clearTimeout(lockTimer.current);
        lockTimer.current = window.setTimeout(() => (busyRef.current = false), FALLBACK_LOCK_MS);
      }
    },
    [tweenTo, useVideo, videoVisible],
  );

  useEffect(
    () => () => {
      stopTween();
      if (lockTimer.current) window.clearTimeout(lockTimer.current);
    },
    [],
  );

  /* ---------- wheel: native listener so preventDefault works (React's is passive) ---------- */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const g = { last: 0, dir: 0, acc: 0, consumed: false };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (Math.abs(dy) <= Math.abs(e.deltaX * unit)) return; // horizontal intent
      const dir = Math.sign(dy);
      if (!dir) return;

      const now = performance.now();
      const continuing = now - g.last < GESTURE_GAP_MS && dir === g.dir;
      g.last = now;

      // inertia / repeated notches of a gesture that already moved one stage
      if (continuing && g.consumed) {
        e.preventDefault();
        return;
      }
      if (!continuing) {
        g.dir = dir;
        g.acc = 0;
        g.consumed = false;
      }

      const target = stageRef.current + dir;
      if (busyRef.current) {
        // a transition is running: never stack another one, never let the page jump
        e.preventDefault();
        g.consumed = true;
        return;
      }
      if (target < 0 || target > LAST) return; // first/last stage → normal page scroll

      e.preventDefault();
      g.acc += Math.abs(dy);
      if (g.acc >= WHEEL_STEP_PX) {
        g.consumed = true;
        goTo(target);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [goTo]);

  /* ---------- touch: vertical swipes inside the visual ---------- */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const tt = { x: 0, y: 0, decided: false, take: false, dir: 0, dy: 0 };

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      tt.x = e.touches[0].clientX;
      tt.y = e.touches[0].clientY;
      tt.decided = false;
      tt.take = false;
      tt.dy = 0;
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const dx = tt.x - e.touches[0].clientX;
      const dy = tt.y - e.touches[0].clientY;
      tt.dy = dy;
      if (!tt.decided) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        tt.decided = true;
        if (Math.abs(dx) > Math.abs(dy)) return; // horizontal: leave it alone
        tt.dir = dy > 0 ? 1 : -1; // swipe up → advance
        const target = stageRef.current + tt.dir;
        tt.take = busyRef.current || (target >= 0 && target <= LAST);
      }
      if (tt.take && e.cancelable) e.preventDefault();
    };
    const onEnd = () => {
      if (tt.take && !busyRef.current && Math.abs(tt.dy) >= SWIPE_PX) goTo(stageRef.current + tt.dir);
      tt.take = false;
      tt.decided = false;
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [goTo]);

  /* ---------- buttons ---------- */
  const onTab = (key: string) => {
    // the component stage for that button (stage 00 shares DEVICE copy but is the assembled view)
    const idx = STAGES.findIndex((s, i) => i > 0 && s.tab === key);
    if (idx >= 0) goTo(idx);
  };
  const onReset = () => goTo(0);

  /* ---------- first frame ready → reveal video (poster stays underneath: no black frame) ---------- */
  const onLoadedData = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.videoWidth && v.videoHeight) setAspect(v.videoWidth / v.videoHeight);
    const t0 = stageTimes[stageRef.current] as number;
    const reveal = () => setVideoVisible(true);
    if (Math.abs(v.currentTime - t0) < 0.001) reveal();
    else {
      v.addEventListener("seeked", reveal, { once: true });
      v.currentTime = t0;
    }
  };

  const current = STAGES[stage];
  const copy = S.copy[current.copy as CopyKey];

  return (
    <div className="mt-12 grid items-center gap-10 text-left lg:mt-10 lg:grid-cols-[1fr_695px] lg:items-start lg:gap-6">
      <figure className="flex flex-col items-center">
        <div
          ref={viewportRef}
          data-testid="structure-viewport"
          className="relative w-full overscroll-contain"
          aria-label="Product structure visual. Scroll or swipe to explore."
        >
          {useVideo ? (
            <div className="relative mx-auto w-full max-w-[299px]" style={{ aspectRatio: aspect ?? 299 / 437 }}>
              {/* stage-00 poster underneath until the first video frame is decoded */}
              {!videoVisible && (
                <Image
                  src={S.video.poster || STAGES[0].poster}
                  alt=""
                  aria-hidden
                  fill
                  sizes="299px"
                  className="object-contain"
                  priority
                />
              )}
              {videoSrc && (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  poster={S.video.poster || undefined}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  disableRemotePlayback
                  controls={false}
                  loop={false}
                  aria-label={`RUBA ${current.key === "default" ? "fully assembled" : current.key} view`}
                  onLoadedData={onLoadedData}
                  onError={() => setVideoFailed(true)}
                  className={`absolute inset-0 size-full object-contain transition-opacity duration-300 ${videoVisible ? "opacity-100" : "opacity-0"}`}
                />
              )}
            </div>
          ) : (
            /* Original poster cross-fade, kept until the MP4 is supplied. */
            <div className="relative mx-auto grid aspect-square w-full max-w-[440px] place-items-center">
              {STAGES.map((st, i) => (
                <Image
                  key={st.key}
                  src={st.poster}
                  alt={i === stage ? `RUBA ${st.key === "default" ? "fully assembled" : st.key} view` : ""}
                  width={440}
                  height={440}
                  aria-hidden={i !== stage}
                  className={`absolute inset-0 m-auto max-h-full w-auto object-contain mix-blend-multiply transition-all duration-700 ${
                    i === stage ? "scale-100 opacity-100" : "scale-95 opacity-0"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        <figcaption style={{ fontFamily: INTER }} className="mt-[14px] text-[14px] tracking-wide text-[#b0a497] md:text-[16px] md:tracking-normal">
          {S.hint}
        </figcaption>
      </figure>

      <div className="flex flex-col lg:min-h-[456px] lg:pt-[14px]">
        <div key={current.key} className="transition-[opacity,translate] duration-500 ease-[var(--ease-premium)] motion-safe:starting:translate-y-1.5 motion-safe:starting:opacity-0" aria-live="polite">
          <h3 className="text-[28px] font-medium leading-[1.55] text-[#222] md:text-[40px]">{copy.title}</h3>
          <div className="mt-[19.2px] text-[17px] leading-[1.55] text-[#555] md:text-[22.354px]">
            {copy.paragraphs.map((lines, pi) => (
              <p key={pi} className={pi > 0 ? "mt-[1.55em]" : undefined}>
                {lines.map((line, li) => (
                  <Fragment key={li}>
                    <span className="lg:block">{line}</span>
                    {li < lines.length - 1 && <span className="lg:hidden"> </span>}
                  </Fragment>
                ))}
              </p>
            ))}
          </div>
        </div>

        <div role="tablist" aria-label="Product structure" className="mt-10 flex flex-wrap items-center gap-3 md:mt-[60px] md:gap-[19.2px] lg:flex-nowrap">
          {S.tabs.map((tab) => {
            const on = current.tab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onTab(tab.key)}
                className={`rounded-[9.6px] border-[1.2px] border-solid px-6 py-[10px] text-[16px] font-medium leading-normal whitespace-nowrap transition-[color,border-color,background-color] duration-300 md:px-[60px] md:py-[12px] md:text-[19.2px] ${
                  on ? "border-transparent text-white [background-origin:border-box]" : "border-[#b0a497] bg-transparent text-[#b0a497] hover:text-[#857469]"
                }`}
                style={on ? { backgroundImage: "linear-gradient(165.32deg, rgb(194, 167, 146) 0%, rgb(133, 84, 53) 100%)" } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onReset}
          style={{ fontFamily: INTER }}
          className="mt-10 w-fit text-[16px] text-[#b0a497] underline decoration-from-font underline-offset-[3px] hover:text-[#857469] md:text-[19.2px] lg:mt-auto"
        >
          {S.reset}
        </button>
      </div>
    </div>
  );
}
