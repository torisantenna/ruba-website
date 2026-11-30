"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";

/**
 * Product Structure explorer — Figma 3872:46233 (default/DEVICE), 46378 (PATCH), 46523 (CONTACT).
 *
 * Wheel-controlled video scrubbing. The three original videos form ONE continuous timeline:
 *
 *   stage 00 (assembled, device@0) ─ patch 0→3.3 ─ PATCH ─ device 0→3.1 ─ DEVICE ─ contact 0→2.9 ─ CONTACT
 *
 * A single position `pos` (seconds along that timeline) drives everything: which video is
 * visible, its `currentTime`, the active button and the copy. Videos are never `play()`ed.
 *  - wheel / trackpad over the visual: delta is mapped straight onto the timeline
 *    (down = forward, up = backward, speed follows the wheel, stops the moment the wheel stops).
 *    At the very start (scrolling up) or end (scrolling down) the event is not captured, so the
 *    page scrolls on naturally. Outside the visual the page scrolls normally.
 *  - buttons / Reset / touch swipes: ease `pos` to that stage's point along the same timeline.
 *
 * Crossing a segment boundary seeks the incoming video to the matching frame while the outgoing
 * one stays on screen; only once that frame is decoded does the 280 ms cross-fade start, so there
 * is no black frame or flicker. Seeks are only issued when the previous one has rendered (every
 * frame is a keyframe), so there is no backlog in either direction.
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
const SWIPE_PX = 40;
const FADE_MS = 280; // cross-fade between videos
const SCRUB_RATE = 0.7; // buttons/Reset: ms of animation per ms of footage (≈1.4× real time)
const SEC_PER_PX = 0.0045; // wheel: timeline seconds per pixel of wheel delta (one mouse notch ≈ 0.45 s)
const SMOOTH_MS = 40; // wheel: time constant that turns discrete notches into motion (settles in ~0.12 s)

/** Timeline: segment i plays STAGES[i+1].video from 0 to STAGES[i+1].time. */
const SEGMENTS = STAGES.slice(1).reduce<{ video: VideoKey; start: number; end: number }[]>((acc, s) => {
  const start = acc.length ? acc[acc.length - 1].end : 0;
  acc.push({ video: s.video as VideoKey, start, end: start + s.time });
  return acc;
}, []);
const TOTAL = SEGMENTS[SEGMENTS.length - 1].end;
/** Timeline position of every stage (stage 0 = 0, stage i = end of segment i-1). */
const POINTS = [0, ...SEGMENTS.map((s) => s.end)];

/** Which video and frame represent timeline position `p`. */
const locate = (p: number): { video: VideoKey; time: number } => {
  if (p <= 0) return { video: STAGES[0].video as VideoKey, time: STAGES[0].time };
  const seg = SEGMENTS.find((s) => p <= s.end) ?? SEGMENTS[SEGMENTS.length - 1];
  return { video: seg.video, time: Math.min(p, seg.end) - seg.start };
};
/** The stage whose point is nearest to `p` → active button + copy. */
const stageAt = (p: number) =>
  POINTS.reduce((best, pt, i) => (Math.abs(pt - p) < Math.abs(POINTS[best] - p) ? i : best), 0);
const clamp = (p: number) => Math.max(0, Math.min(TOTAL, p));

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
  const posRef = useRef(0); // displayed timeline position
  const targetRef = useRef(0); // where the wheel wants it
  const tweenRef = useRef<{ from: number; to: number; start: number; dur: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrame = useRef(0);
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
  const show = useCallback((k: VideoKey) => {
    visibleRef.current = k;
    setVisible(k);
  }, []);

  const syncStage = useCallback((p: number) => {
    const s = stageAt(p);
    if (s !== stageRef.current) {
      stageRef.current = s;
      setStage(s);
    }
  }, []);

  /** Seek a (possibly hidden) video and resolve once that frame is decoded. */
  const seek = useCallback(
    (k: VideoKey, time: number) =>
      new Promise<void>((resolve) => {
        const v = videoEls.current[k];
        if (!v || v.readyState < 1) return resolve();
        v.pause();
        if (Math.abs(v.currentTime - time) < 0.001 && !v.seeking) return resolve();
        v.addEventListener("seeked", () => resolve(), { once: true });
        v.currentTime = time;
      }),
    [],
  );

  /**
   * Put the frame for `p` on screen. Returns true once the right video is visible and on its frame.
   * The incoming video is only revealed after its frame has decoded → no black frame on a switch.
   */
  const render = useCallback(
    (p: number) => {
      const { video, time } = locate(p);
      const v = videoEls.current[video];
      if (!v) return true;
      if (!v.paused) v.pause();
      const onFrame = Math.abs(v.currentTime - time) < 0.001;
      // only issue a new seek once the previous one has rendered → no backlog in either direction
      if (!v.seeking && !onFrame) v.currentTime = time;
      if (video !== visibleRef.current && !v.seeking && v.readyState >= 2 && Math.abs(v.currentTime - time) < 0.08) show(video);
      return video === visibleRef.current && !v.seeking && onFrame;
    },
    [show],
  );

  /* ---------- one rAF loop for wheel smoothing and button tweens ---------- */
  const tick = useCallback(
    (now: number) => {
      const dt = Math.min(64, now - (lastFrame.current || now));
      lastFrame.current = now;
      const tw = tweenRef.current;
      if (tw) {
        const k = Math.min(1, (now - tw.start) / tw.dur);
        posRef.current = tw.from + (tw.to - tw.from) * easeInOutCubic(k);
        targetRef.current = posRef.current;
        if (k >= 1) tweenRef.current = null;
      } else {
        const gap = targetRef.current - posRef.current;
        posRef.current = Math.abs(gap) < 0.002 ? targetRef.current : posRef.current + gap * (1 - Math.exp(-dt / SMOOTH_MS));
      }
      syncStage(posRef.current);
      const settled = render(posRef.current);
      if (tweenRef.current || posRef.current !== targetRef.current || !settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastFrame.current = 0;
      }
    },
    [render, syncStage],
  );

  const kick = useCallback(() => {
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  /* ---------- buttons / Reset / swipe: ease along the same timeline to a stage ---------- */
  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(LAST, index));
      const to = POINTS[next];
      if (!readyRef.current) {
        // videos not decoded yet: switch posters only
        posRef.current = targetRef.current = to;
        stageRef.current = next;
        setStage(next);
        show(STAGES[next].video as VideoKey);
        return;
      }
      const from = posRef.current;
      const dist = Math.abs(to - from);
      if (dist < 0.001 && !tweenRef.current) return;
      const dur = reducedMotion.current ? 200 : Math.min(1800, Math.max(500, dist * 1000 * SCRUB_RATE));
      tweenRef.current = { from, to, start: performance.now(), dur };
      kick();
    },
    [kick, show],
  );

  /* ---------- once every video has its first frame: park each on the right frame ---------- */
  const decoded = useRef<Set<VideoKey>>(new Set());
  const onLoaded = (k: VideoKey) => {
    decoded.current.add(k);
    if (readyRef.current || decoded.current.size < VIDEO_KEYS.length) return;
    const cur = locate(posRef.current);
    Promise.all(VIDEO_KEYS.map((key) => seek(key, key === cur.video ? cur.time : 0))).then(() => {
      readyRef.current = true;
      setReady(true);
      show(cur.video);
    });
  };

  /* ---------- wheel: native listener so preventDefault works (React's is passive) ---------- */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !readyRef.current) return; // pinch-zoom, or nothing to scrub yet
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (!dy || Math.abs(dy) <= Math.abs(e.deltaX * unit)) return; // horizontal intent
      const base = targetRef.current;
      // first frame + scrolling up, or last frame + scrolling down → let the page scroll on
      if ((dy < 0 && base <= 0) || (dy > 0 && base >= TOTAL)) return;
      e.preventDefault();
      tweenRef.current = null; // the wheel takes over from any button animation
      targetRef.current = clamp(base + dy * SEC_PER_PX);
      kick();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [kick]);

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
        tt.take = !!tweenRef.current || (target >= 0 && target <= LAST);
      }
      if (tt.take && e.cancelable) e.preventDefault();
    };
    const onEnd = () => {
      if (tt.take && !tweenRef.current && Math.abs(tt.dy) >= SWIPE_PX) goTo(stageRef.current + tt.dir);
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
