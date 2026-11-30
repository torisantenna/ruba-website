"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";

/**
 * Microcurrent Technology — "Activate RUBA" (Figma 3872:46236 visual, 3872:46296 switch,
 * 3872:46293 label).
 *
 * One `active` state, toggled by the bottom-left switch OR by clicking the product visual.
 *  OFF (default): video paused on its first frame (currentTime = 0), nothing autoplays.
 *  ON: video.play(), looping and muted, until switched off → pause + rewind to frame 0.
 *
 * Independent of the other Technology videos. Until the original MP4 is configured in
 * `content/technology.ts`, the existing image + flow rings are used with the same state.
 */
const M = t.microcurrent;

export function MicrocurrentActivation() {
  const [active, setActive] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const useVideo = Boolean(M.video.src) && !videoFailed;

  // the first frame may already be decoded before hydration attaches onLoadedData
  useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 2) setFrameReady(true);
  }, [useVideo]);

  useEffect(() => {
    const v = videoRef.current;
    if (!useVideo || !v) return;
    if (active) {
      v.loop = true;
      const p = v.play();
      if (p) p.catch(() => setActive(false)); // blocked playback → reflect the real state
    } else {
      v.pause();
      if (v.currentTime !== 0) v.currentTime = 0;
    }
  }, [active, useVideo]);

  const toggle = () => setActive((a) => !a);

  return (
    <div className="relative mt-10 overflow-hidden rounded-[24px] bg-[#7c6656]">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={active}
        aria-label={active ? "Turn RUBA off" : "Activate RUBA"}
        className="relative block w-full cursor-pointer"
        data-testid="mc-product"
      >
        <div className="relative mx-auto w-full max-w-[991px]">
          {/* Image keeps the exact layout box; the video sits on top once its first frame is decoded. */}
          <Image src={M.image} alt="Two RUBA devices on four-petal patches" width={991} height={557} className="h-auto w-full" />
          {useVideo && (
            <video
              ref={videoRef}
              src={M.video.src}
              muted
              playsInline
              preload="auto"
              loop
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden
              tabIndex={-1}
              onLoadedData={() => setFrameReady(true)}
              onError={() => setVideoFailed(true)}
              className={`pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-300 ${frameReady ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>
        {/* microcurrent flow rings — used with the still image until the video is supplied */}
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

      {/* Bottom-left switch — Figma component "Group" (100 × 44) */}
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label="Activate RUBA"
        onClick={toggle}
        data-testid="mc-switch"
        className={`absolute bottom-5 left-5 h-[44px] w-[100px] rounded-full transition-colors duration-300 md:bottom-[40px] md:left-[40px] ${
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
          {active ? M.toggle.on : M.toggle.off}
        </span>
      </button>

      <div className="pointer-events-none absolute bottom-5 right-5 max-w-[240px] text-right leading-[1.55] text-white md:bottom-[40px] md:right-[40px] md:max-w-[260px]">
        <p style={{ fontFamily: 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif' }} className="text-[18px] font-medium md:text-[22.354px]">{M.toggle.title}</p>
        <p className="mt-1 text-[14px] text-white/90 md:mt-[14.9px] md:text-[18.629px]">
          {M.toggle.hint[0]} <br className="hidden md:block" />
          {M.toggle.hint[1]}
        </p>
      </div>
    </div>
  );
}
