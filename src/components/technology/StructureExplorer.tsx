"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";
import { useT } from "@/i18n";

/**
 * Product Structure explorer — Figma 3872:46233 (default/DEVICE), 46378 (PATCH), 46523 (CONTACT).
 *
 * Two independent pieces of state:
 *  - selectedStage (`stage`): the assembled default / PATCH / DEVICE / CONTACT. Changed ONLY by a
 *    button click/tap or Reset — never by the wheel, scrolling, playback position or a video ending.
 *  - videoProgress (`pos`): currentTime of the selected stage's video. Changed by the wheel and by
 *    the button/Reset transition. Videos are never `play()`ed.
 *
 * Wheel / trackpad over the visual scrubs the selected video: down = forward, up = backward, speed
 * follows the wheel and it stops the moment the wheel stops. It never crosses into another video:
 * at the first frame (scrolling up) or last frame (scrolling down) the event is left alone, so the
 * page scrolls on. Outside the visual and on touch screens the page scrolls normally.
 *
 * Buttons keep the existing transitions (scrub within a video, or cross-fade to the next video's
 * first frame and scrub to the stage frame; backwards: rewind, then cross-fade). The incoming video
 * is revealed only after its frame is decoded, so there is no black frame or flicker.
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
const FADE_MS = 280; // cross-fade between videos
const SCRUB_RATE = 0.7; // buttons/Reset: ms of animation per ms of footage (≈1.4× real time)
const SMOOTH_MS = 40; // settle time constant when not tweening

const SEC_PER_PX = 0.0045; // wheel: seconds of the current video per pixel of wheel delta (one mouse notch ≈ 0.45 s)
const END_PAD = 0.04; // stay just inside the last frame (seeking to `duration` can blank in some browsers)

/** Figma sets the hint and Reset in Inter (not bundled → system fallback). */
const INTER = 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif';

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function StructureExplorer() {
  const { L, t: tr } = useT();
  const SL = L(S);
  /** selectedStage — DEVICE / PATCH / CONTACT (+ the assembled default). Changed ONLY by a click/tap or Reset. */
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
  /** The video the wheel controls (= the selected stage's video once a switch has finished). */
  const activeRef = useRef<VideoKey>(STAGES[0].video as VideoKey);
  /** videoProgress — displayed currentTime of the active video, and where the wheel wants it. */
  const posRef = useRef<number>(STAGES[0].time);
  const targetRef = useRef<number>(STAGES[0].time);
  const tweenRef = useRef<{ from: number; to: number; start: number; dur: number; done?: () => void } | null>(null);
  const switchingRef = useRef(false); // a button/Reset cross-fade between two videos is running
  const runId = useRef(0);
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

  const selectStage = useCallback((s: number) => {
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

  /** Put the active video on time `p`. Returns true once that frame is on screen. */
  const render = useCallback((p: number) => {
    const v = videoEls.current[activeRef.current];
    if (!v) return true;
    if (!v.paused) v.pause();
    const onFrame = Math.abs(v.currentTime - p) < 0.001;
    // only issue a new seek once the previous one has rendered → no backlog in either direction
    if (!v.seeking && !onFrame) v.currentTime = p;
    return !v.seeking && onFrame;
  }, []);

  /* ---------- one rAF loop: wheel smoothing + button/Reset tweens, on the active video only ---------- */
  const tick = useCallback(
    (now: number) => {
      const dt = Math.min(64, now - (lastFrame.current || now));
      lastFrame.current = now;
      const tw = tweenRef.current;
      let finished: (() => void) | undefined;
      if (tw) {
        const k = Math.min(1, (now - tw.start) / tw.dur);
        posRef.current = tw.from + (tw.to - tw.from) * easeInOutCubic(k);
        targetRef.current = posRef.current;
        if (k >= 1) {
          tweenRef.current = null;
          finished = tw.done;
        }
      } else {
        const gap = targetRef.current - posRef.current;
        posRef.current = Math.abs(gap) < 0.002 ? targetRef.current : posRef.current + gap * (1 - Math.exp(-dt / SMOOTH_MS));
      }
      const settled = render(posRef.current);
      if (tweenRef.current || posRef.current !== targetRef.current || !settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastFrame.current = 0;
      }
      finished?.();
    },
    [render],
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

  /** Ease the active video to `to` (existing button scrub speed). */
  const tweenTo = useCallback(
    (to: number, done?: () => void) => {
      const from = posRef.current;
      const dist = Math.abs(to - from);
      const dur = reducedMotion.current ? 200 : Math.min(1800, Math.max(500, dist * 1000 * SCRUB_RATE));
      tweenRef.current = dist < 0.001 ? null : { from, to, start: performance.now(), dur, done };
      if (!tweenRef.current) {
        targetRef.current = posRef.current = to;
        done?.();
      }
      kick();
    },
    [kick],
  );

  /* ---------- buttons / Reset: select a stage, then show its video at the stage's frame ----------
   * Same transitions as before:
   *  - same video      → scrub to the stage frame
   *  - forward, other  → cross-fade to the next video's first frame, then scrub to the stage frame
   *  - backward, other → rewind the current video to 0, then cross-fade to the target video already
   *                      parked at its stage frame
   */
  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(LAST, index));
      const from = stageRef.current;
      const target = STAGES[next];
      const tv = target.video as VideoKey;
      selectStage(next); // the clicked button and its copy are active immediately
      const id = ++runId.current;
      if (!readyRef.current) {
        // videos not decoded yet: switch posters only
        activeRef.current = tv;
        posRef.current = targetRef.current = target.time;
        show(tv);
        return;
      }
      if (tv === activeRef.current) {
        switchingRef.current = false;
        tweenTo(target.time);
        return;
      }
      switchingRef.current = true;
      const finish = () => {
        if (id === runId.current) switchingRef.current = false;
      };
      if (next > from) {
        void seek(tv, 0).then(() => {
          if (id !== runId.current) return;
          activeRef.current = tv;
          posRef.current = targetRef.current = 0;
          show(tv);
          tweenTo(target.time, finish);
        });
      } else {
        tweenTo(0, () => {
          if (id !== runId.current) return;
          void seek(tv, target.time).then(() => {
            if (id !== runId.current) return;
            activeRef.current = tv;
            posRef.current = targetRef.current = target.time;
            show(tv);
            window.setTimeout(finish, FADE_MS);
          });
        });
      }
    },
    [seek, selectStage, show, tweenTo],
  );

  /* ---------- once every video has its first frame: park each on the right frame ---------- */
  const decoded = useRef<Set<VideoKey>>(new Set());
  const onLoaded = (k: VideoKey) => {
    decoded.current.add(k);
    if (readyRef.current || decoded.current.size < VIDEO_KEYS.length) return;
    const cur = activeRef.current;
    Promise.all(VIDEO_KEYS.map((key) => seek(key, key === cur ? posRef.current : 0))).then(() => {
      readyRef.current = true;
      setReady(true);
      show(cur);
    });
  };

  /* ---------- wheel: scrubs the ACTIVE video only; never changes the selection or the video ----------
   * Native listener so preventDefault works (React's is passive). At the first frame scrolling up, or
   * the last frame scrolling down, the event is left alone → the page scrolls on. Outside the visual
   * nothing is intercepted. Mouse wheels and trackpads both arrive here (pixel/line/page deltas). */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !readyRef.current) return; // pinch-zoom, or nothing to scrub yet
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (!dy || Math.abs(dy) <= Math.abs(e.deltaX * unit)) return; // horizontal intent
      if (switchingRef.current) {
        e.preventDefault(); // a button cross-fade is running: hold still, don't jump the page
        return;
      }
      const d = videoEls.current[activeRef.current]?.duration;
      const max = d && Number.isFinite(d) ? Math.max(0, d - END_PAD) : 0; // last scrubbable frame
      const base = tweenRef.current ? posRef.current : targetRef.current;
      if ((dy < 0 && base <= 0) || (dy > 0 && base >= max)) return; // boundary → normal page scroll
      e.preventDefault();
      tweenRef.current = null; // the wheel takes over from a same-video button scrub
      targetRef.current = Math.max(0, Math.min(max, base + dy * SEC_PER_PX));
      kick();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [kick]);

  /* ---------- buttons ---------- */
  const onTab = (key: string) => {
    // the component stage for that button (stage 00 shares DEVICE copy but is the assembled view)
    const idx = STAGES.findIndex((s, i) => i > 0 && s.tab === key);
    if (idx >= 0) goTo(idx);
  };
  const onReset = () => goTo(0);

  const current = STAGES[stage];
  const copy = SL.copy[current.copy as CopyKey];

  return (
    <div ref={rootRef} className="mt-12 grid items-center gap-10 text-left lg:mt-10 lg:grid-cols-[1fr_695px] lg:items-start lg:gap-6">
      <figure className="flex flex-col items-center">
        <div
          ref={viewportRef}
          data-testid="structure-viewport"
          data-stage={current.key}
          data-ready={ready || undefined}
          className="relative aspect-square w-full max-w-[440px]"
          aria-label={tr("Product structure visual. Scroll over it to move through the video; use the DEVICE, PATCH and CONTACT buttons to switch.")}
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
          <span className="sr-only">{tr(current.key === "default" ? "RUBA fully assembled view" : `RUBA ${current.key} view`)}</span>
        </div>
        <figcaption style={{ fontFamily: INTER }} className="mt-[14px] text-[14px] tracking-wide text-[#b0a497] md:text-[16px] md:tracking-normal">
          <span className="[@media(hover:none)]:hidden">{SL.hint}</span>
          <span className="hidden [@media(hover:none)]:inline">{SL.hintTouch}</span>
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

        <div role="tablist" aria-label={tr("Product structure")} className="mt-10 flex items-center gap-[clamp(6px,2vw,12px)] md:mt-[60px] md:flex-wrap md:gap-[19.2px] lg:flex-nowrap">
          {SL.tabs.map((tab) => {
            const on = current.tab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onTab(tab.key)}
                className={`min-h-[44px] rounded-[9.6px] border-[1.2px] border-solid px-[clamp(10px,3.3vw,24px)] py-[10px] text-[clamp(11.5px,3.4vw,16px)] font-medium leading-normal whitespace-nowrap md:min-h-0 transition-[color,border-color,background-color] duration-300 md:px-[60px] md:py-[12px] md:text-[19.2px] ${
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
          {SL.reset}
        </button>
      </div>
    </div>
  );
}
