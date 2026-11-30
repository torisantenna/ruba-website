"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";
import { useT } from "@/i18n";
import { useSeamlessLoop } from "./useSeamlessLoop";

/**
 * How It Works on Skin — skin cross-section video (Figma 3872:46370).
 * Plays muted + looped while the section is in the viewport (IntersectionObserver), pauses when it
 * leaves, resumes when it returns. No controls, no user action. Independent of the other videos.
 *
 * Geometry and blending reproduce Figma: the 1280 × 720 video is scaled to 1074 px wide and offset
 * 106 px up inside the 379 px tall slot (same box and position as the previous still), and its left
 * and bottom edges fade into the background (mask values recovered from the Figma render).
 */
const K = t.skin;
const BOX_CLASS = "mt-6 h-auto w-full lg:absolute lg:right-[-110px] lg:top-0 lg:mt-0 lg:w-[1057px] lg:-z-0 lg:opacity-95";
const BOX_W = 1057;
const BOX_H = 379;
const MEDIA = { w: 1074, h: 604, x: 0, y: -106 };
const FADE =
  "linear-gradient(to right, transparent 0%, #000 35.48%), linear-gradient(to bottom, #000 83.1%, transparent 100%)";

export function SkinVideo() {
  const { t: tr } = useT();
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const useVideo = Boolean(K.video.src) && !failed;

  // a load error can fire before hydration attaches onError — check the element once mounted
  useEffect(() => {
    const v = videoRef.current;
    if (v && (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) setFailed(true);
  }, []);

  useSeamlessLoop(videoRef, K.video.loopFrom, useVideo && inView);

  useEffect(() => {
    const el = wrapRef.current;
    if (!useVideo || !el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [useVideo]);

  useEffect(() => {
    const v = videoRef.current;
    if (!useVideo || !v) return;
    if (inView && !document.hidden) {
      const p = v.play();
      if (p) p.catch(() => {}); // autoplay refused: stays on the first-frame poster, no controls shown
    } else {
      v.pause();
    }
    const onVis = () => {
      if (document.hidden) v.pause();
      else if (inView) v.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [inView, useVideo]);

  if (!useVideo) {
    return (
      <Image
        src={K.image}
        alt={tr("Cross-section illustration: RUBA patch on the skin surface above dermal layers")}
        width={BOX_W}
        height={BOX_H}
        className={BOX_CLASS}
        data-testid="skin-visual"
      />
    );
  }

  return (
    <div
      ref={wrapRef}
      data-testid="skin-visual"
      className={`relative aspect-[1057/379] overflow-hidden ${BOX_CLASS}`}
      style={{ maskImage: FADE, WebkitMaskImage: FADE, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
    >
      <video
        ref={videoRef}
        src={K.video.src}
        poster={K.video.poster}
        muted
        loop
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        aria-label={tr("Cross-section animation: microcurrents travelling from the RUBA patch into the skin layers")}
        tabIndex={-1}
        onError={() => setFailed(true)}
        className="pointer-events-none absolute max-w-none"
        style={{
          width: `${(MEDIA.w / BOX_W) * 100}%`,
          height: `${(MEDIA.h / BOX_H) * 100}%`,
          left: `${(MEDIA.x / BOX_W) * 100}%`,
          top: `${(MEDIA.y / BOX_H) * 100}%`,
        }}
      />
    </div>
  );
}
