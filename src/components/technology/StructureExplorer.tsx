"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";

/**
 * Product Structure explorer — Figma 3872:46233 (default/DEVICE), 46378 (PATCH), 46523 (CONTACT).
 *
 * Stages: 00 assembled → PATCH → DEVICE → CONTACT. One interaction state (`stage`) drives the
 * visible video, its timeline, the active button and the copy.
 *
 * Each Figma state has its own original video (device / patch / contact). Videos are never
 * `play()`ed: `currentTime` is eased with requestAnimationFrame, so every move can run forwards
 * or backwards.
 *  - same video      → scrub straight to the target time (e.g. Reset from DEVICE reassembles)
 *  - forward, other  → cross-fade to the next video's first frame, then scrub to its stage time
 *  - backward, other → rewind the current video to its first frame, then cross-fade to the
 *                      previous stage's video already paused at that stage's frame
 *
 * Input: wheel over the visual (one gesture = one stage; trackpad inertia swallowed; page scrolls
 * normally past the first/last stage), vertical swipes on touch, the three buttons, and Reset.
 *
 * All three videos are fetched completely (blob URLs) as the section approaches the viewport, so
 * seeking never waits on the network. Each <video> shows its first-frame poster until decoded.
 */

const S = t.structure;
type Stage = (typeof S.stages)[number];
type VideoKey = keyof typeof S.videos;
type CopyKey = keyof typeof S.copy;

const STAGES: readonly Stage[] = S.stages;
const LAST = STAGES.length - 1;
const VIDEO_KEYS = Object.keys(S.videos) as VideoKey[];
const BOX = 440; // stage box (Figma PATCH/CONTACT slot), every window is centred in it
const WHEEL_STEP_PX = 40; // accumulated delta that counts as a deliberate gesture
const GESTURE_GAP_MS = 220; // wheel events closer than this belong to the same gesture
const SWIPE_PX = 40;
const FADE_MS = 280; // cross-fade between videos
const SCRUB_RATE = 0.7; // ms of animation per ms of footage (≈1.4× real time)

/** Figma sets the hint and Reset in Inter (not bundled → system fallback). */
const INTER = 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif';

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function StructureExplorer() {
  const [stage, setStage] = useState(0);
  const [visible, setVisible] = useState<VideoKey>(STAGES[0].video as VideoKey);
  const [sources, setSources] = useState<Partial<Record<VideoKey, string>>>({});
  const [ready, setReady] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const videoEls = useRef<Partial<Record<VideoKey, HTMLVideoElement | null>>>({});
  const stageRef = useRef(0);
  const visibleRef = useRef<VideoKey>(STAGES[0].video as VideoKey);
  const readyRef = useRef(false);
  const busyRef = useRef(false);
  const runId = useRef(0);
  const rafRef = useRef<number | null>(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  /* ---------- preload: fetch all three files once the section is near ---------- */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const urls: string[] = [];
    let cancelled = false;
    const load = () => {
      VIDEO_KEYS.forEach((k) => {
        fetch(S.videos[k].src)
          .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.blob();
          })
          .then((b) => {
            if (cancelled) return;
            const url = URL.createObjectURL(b);
            urls.push(url);
            setSources((s) => ({ ...s, [k]: url }));
          })
          .catch((err) => console.error(`[StructureExplorer] could not load ${S.videos[k].src}:`, err));
      });
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(root);
    return () => {
      cancelled = true;
      io.disconnect();
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  /* ---------- helpers ---------- */
  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  /** Seek a (possibly hidden) video and resolve once that frame is decoded. */
  const seek = useCallback(
    (k: VideoKey, time: number) =>
      new Promise<void>((resolve) => {
        const v = videoEls.current[k];
        if (!v || v.readyState < 1) return resolve();
        v.pause();
        if (Math.abs(v.currentTime - time) < 0.001 && !v.seeking) return resolve();
        const done = () => resolve();
        v.addEventListener("seeked", done, { once: true });
        v.currentTime = time;
      }),
    [],
  );

  /** Ease a video's currentTime to `target`. Resolves early (false) if superseded by `id`. */
  const scrub = useCallback(
    (k: VideoKey, target: number, id: number) =>
      new Promise<boolean>((resolve) => {
        const v = videoEls.current[k];
        if (!v) return resolve(true);
        stopRaf();
        v.pause();
        const from = v.currentTime;
        const dist = Math.abs(target - from);
        if (dist < 0.001) return resolve(true);
        const duration = reducedMotion.current ? 200 : Math.min(1800, Math.max(500, dist * 1000 * SCRUB_RATE));
        const start = performance.now();
        const frame = (now: number) => {
          if (id !== runId.current) return resolve(false);
          const p = Math.min(1, (now - start) / duration);
          const desired = from + (target - from) * easeInOutCubic(p);
          // only issue a new seek once the previous one has rendered → no backlog, no flicker
          if (!v.seeking && Math.abs(v.currentTime - desired) > 0.001) v.currentTime = desired;
          if (p < 1 || v.seeking || Math.abs(v.currentTime - target) > 0.001) {
            rafRef.current = requestAnimationFrame(frame);
          } else if (v.currentTime !== target) {
            v.currentTime = target; // land on the exact stage frame
            rafRef.current = requestAnimationFrame(frame);
          } else {
            rafRef.current = null;
            resolve(true);
          }
        };
        rafRef.current = requestAnimationFrame(frame);
      }),
    [stopRaf],
  );

  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

  const show = useCallback((k: VideoKey) => {
    visibleRef.current = k;
    setVisible(k);
  }, []);

  /* ---------- the single transition used by every input ---------- */
  const goTo = useCallback((index: number) => {
    const next = Math.max(0, Math.min(LAST, index));
    const from = stageRef.current;
    const target = STAGES[next];
    const targetVideo = target.video as VideoKey;
    const curVideo = visibleRef.current;
    const curEl = videoEls.current[curVideo];
    const settled = curVideo === targetVideo && (!readyRef.current || !curEl || Math.abs(curEl.currentTime - target.time) < 0.01);
    if (next === from && settled && !busyRef.current) return;

    stageRef.current = next;
    setStage(next); // copy + active button update immediately
    const id = ++runId.current;
    busyRef.current = true;
    const finish = () => {
      if (id === runId.current) busyRef.current = false;
    };

    // videos not decoded yet: switch posters only
    if (!readyRef.current) {
      show(targetVideo);
      window.setTimeout(finish, FADE_MS);
      return;
    }

    const run = async () => {
      if (curVideo === targetVideo) {
        await scrub(targetVideo, target.time, id);
      } else if (next > from) {
        await seek(targetVideo, 0);
        if (id !== runId.current) return;
        show(targetVideo);
        await scrub(targetVideo, target.time, id);
      } else {
        const ok = await scrub(curVideo, 0, id);
        if (!ok) return;
        await seek(targetVideo, target.time);
        if (id !== runId.current) return;
        show(targetVideo);
        await wait(FADE_MS);
      }
      finish();
    };
    void run();
  }, [scrub, seek, show]);

  /* ---------- once every video has its first frame: park each on the right frame ---------- */
  const decoded = useRef<Set<VideoKey>>(new Set());
  const onLoaded = (k: VideoKey) => {
    decoded.current.add(k);
    if (readyRef.current || decoded.current.size < VIDEO_KEYS.length) return;
    const cur = STAGES[stageRef.current];
    Promise.all(VIDEO_KEYS.map((key) => seek(key, key === cur.video ? cur.time : 0))).then(() => {
      readyRef.current = true;
      setReady(true);
      show(cur.video as VideoKey);
    });
  };

  useEffect(() => () => stopRaf(), [stopRaf]);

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

  const current = STAGES[stage];
  const copy = S.copy[current.copy as CopyKey];

  return (
    <div ref={rootRef} className="mt-12 grid items-center gap-10 text-left lg:mt-10 lg:grid-cols-[1fr_695px] lg:items-start lg:gap-6">
      <figure className="flex flex-col items-center">
        <div
          ref={viewportRef}
          data-testid="structure-viewport"
          data-stage={current.key}
          data-ready={ready || undefined}
          className="relative aspect-square w-full max-w-[440px] overscroll-contain"
          aria-label="Product structure visual. Scroll or swipe to explore."
        >
          {VIDEO_KEYS.map((k) => {
            const cfg = S.videos[k];
            const on = visible === k;
            return (
              <div
                key={k}
                aria-hidden={!on}
                className={`absolute overflow-hidden bg-white transition-opacity ease-[var(--ease-premium)] ${on ? "opacity-100" : "opacity-0"}`}
                style={{
                  transitionDuration: `${FADE_MS}ms`,
                  width: pct(cfg.window.w, BOX),
                  height: pct(cfg.window.h, BOX),
                  left: pct((BOX - cfg.window.w) / 2, BOX),
                  top: pct((BOX - cfg.window.h) / 2, BOX),
                }}
              >
                <video
                  ref={(el) => {
                    videoEls.current[k] = el;
                  }}
                  data-video={k}
                  src={sources[k]}
                  poster={cfg.poster}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  disableRemotePlayback
                  controls={false}
                  loop={false}
                  tabIndex={-1}
                  onLoadedData={() => onLoaded(k)}
                  className="absolute max-w-none object-cover"
                  style={{
                    width: pct(cfg.media.w, cfg.window.w),
                    height: pct(cfg.media.h, cfg.window.h),
                    left: pct(cfg.media.x, cfg.window.w),
                    top: pct(cfg.media.y, cfg.window.h),
                  }}
                />
              </div>
            );
          })}
          <span className="sr-only">{`RUBA ${current.key === "default" ? "fully assembled" : current.key} view`}</span>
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
