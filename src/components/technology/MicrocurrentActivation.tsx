"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";
import { useT } from "@/i18n";
import { useSeamlessLoop } from "./useSeamlessLoop";

/**
 * Microcurrent Technology — "Activate RUBA" (Figma 3872:46236 video, 3872:46296 switch,
 * 3872:46293 label).
 *
 * One `active` state, toggled by the bottom-left switch OR by clicking the product visual.
 *  OFF (default): video paused on its first frame (currentTime = 0), nothing autoplays.
 *  ON: video.play(), muted, looping seamlessly (see useSeamlessLoop) until switched off.
 *  OFF again: pause + rewind to frame 0.
 *
 * Independent of the other Technology videos. If the video cannot load, the original still
 * image + flow rings are used with the same state.
 */
const M = t.microcurrent;

/** Soft-edge mask: the outer few % of the frame fade into the identical section colour, so no
 * edge can show even where a browser's video colour conversion differs by a level or two. */
const FEATHER = {
  WebkitMaskImage:
    "linear-gradient(to right, transparent 0, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)",
  WebkitMaskComposite: "source-in",
  maskImage:
    "linear-gradient(to right, transparent 0, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 6%, #000 94%, transparent 100%)",
  maskComposite: "intersect",
} as const;

export function MicrocurrentActivation() {
  const { L, t: tr } = useT();
  const toggleCopy = L(M.toggle);
  const [active, setActive] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const useVideo = Boolean(M.video.src) && !videoFailed;

  // a load error can fire before hydration attaches onError — check the element once mounted
  useEffect(() => {
    const v = videoRef.current;
    if (v && (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) setVideoFailed(true);
  }, []);

  useSeamlessLoop(videoRef, M.video.loopFrom, useVideo && active);

  useEffect(() => {
    const v = videoRef.current;
    if (!useVideo || !v) return;
    if (active) {
      const p = v.play();
      if (p) p.catch(() => setActive(false)); // blocked playback → reflect the real state
    } else {
      v.pause();
      if (v.currentTime !== 0) v.currentTime = 0;
    }
  }, [active, useVideo]);

  const toggle = () => setActive((a) => !a);

  return (
    <>
      {/* Product — Figma 3872:46236, 991 × 557 at (222, 238) of the 1440 × 855 band. No radius, no card:
          the video's background is the section colour and its edges are feathered, so there is no seam
          in either state (paused poster/first frame or playing). */}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={active}
        aria-label={active ? "Turn RUBA off" : "Activate RUBA"}
        className="relative mt-8 block w-full cursor-pointer xl:absolute xl:left-[15.417%] xl:top-[27.836%] xl:mt-0 xl:w-[68.819%]"
        data-testid="mc-product"
      >
        <div className="relative aspect-[991/557] w-full" style={FEATHER}>
          {useVideo ? (
            <video
              ref={videoRef}
              src={M.video.src}
              poster={M.video.poster}
              muted
              playsInline
              preload="auto"
              loop
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden
              tabIndex={-1}
              onError={() => setVideoFailed(true)}
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
          ) : (
            <Image src={M.image} alt={tr("Two RUBA devices on four-petal patches")} width={991} height={557} className="h-auto w-full" />
          )}
        </div>
        {/* microcurrent flow rings — only with the still-image fallback (the video carries the flow) */}
        {!useVideo && (
          <span aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="absolute left-[34%] top-[47%] size-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cream/60 motion-safe:animate-[ruba-pulse_2.4s_ease-out_infinite]"
                style={{ animationDelay: `${i * 0.8}s` }}
              />
            ))}
          </span>
        )}
      </button>

      {/* Bottom row: stacked below 1280, placed in the band corners above (static wrapper → the
          switch and label position against the band). */}
      <div className="mt-6 flex items-end justify-between gap-6 xl:static xl:mt-0 xl:block">
        {/* Bottom-left switch — Figma component "Group" 3872:46296 (100 × 44), x 110, 50 from the bottom */}
        <button
          type="button"
          role="switch"
          aria-checked={active}
          aria-label="Activate RUBA"
          onClick={toggle}
          data-testid="mc-switch"
          className={`relative z-10 h-[44px] w-[100px] shrink-0 rounded-full transition-colors duration-300 xl:absolute xl:bottom-[5.848%] xl:left-[7.639%] ${
            active ? "bg-rose" : "bg-[#e8e2dc]"
          }`}
        >
          <span
            aria-hidden
            className={`absolute top-[6px] size-[32px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)] transition-[left] duration-300 ease-[var(--ease-premium)] ${
              active ? "left-[62px]" : "left-[6px]"
            }`}
          />
          <span
            aria-hidden
            className={`absolute top-1/2 -translate-y-1/2 font-nav text-[12px] leading-none transition-colors duration-300 ${
              active ? "left-[15px] text-white" : "left-[61px] text-[#786857]"
            }`}
          >
            {active ? toggleCopy.on : toggleCopy.off}
          </span>
        </button>

        {/* Figma 3872:46293 — right 108, 50 from the bottom */}
        <div className="pointer-events-none relative z-10 flex flex-col items-end gap-1 text-right leading-[1.55] text-white md:gap-[14.903px] xl:absolute xl:bottom-[5.848%] xl:right-[7.5%]">
          <p style={{ fontFamily: 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif' }} className="text-[18px] font-medium md:text-[22.354px]">
            {toggleCopy.title}
          </p>
          <p className="text-[14px] text-white/80 md:w-[238px] md:text-[18.629px]">
            {toggleCopy.hint[0]} <br className="hidden md:block" />
            {toggleCopy.hint[1]}
          </p>
        </div>
      </div>
    </>
  );
}
