"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { technology as t } from "@/content/technology";

/**
 * How It Works on Skin — skin cross-section video (Figma 3872:46370).
 * Plays muted + looped while the section is in the viewport (IntersectionObserver),
 * pauses when it leaves, resumes when it returns. No controls, no user action needed.
 * Fully independent of the structure explorer and the microcurrent switch.
 *
 * The existing image stays in place as the layout box / first paint, so there is no
 * layout shift or black frame; until the original MP4 is configured it is all that shows.
 */
const K = t.skin;
const IMG_CLASS =
  "mt-6 h-auto w-full lg:absolute lg:right-[-110px] lg:top-0 lg:mt-0 lg:w-[1057px] lg:-z-0 lg:opacity-95";

export function SkinVideo() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const useVideo = Boolean(K.video.src) && !failed;

  // the first frame may already be decoded before hydration attaches onLoadedData
  useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 2) setFrameReady(true);
  }, [useVideo]);

  useEffect(() => {
    const el = wrapRef.current;
    const v = videoRef.current;
    if (!useVideo || !el || !v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const p = v.play();
          if (p) p.catch(() => {}); // autoplay refusal: stays on the first frame, no controls shown
        } else {
          v.pause();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    const onVis = () => {
      if (document.hidden) v.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      v.pause();
    };
  }, [useVideo]);

  return (
    <div ref={wrapRef} className={useVideo ? `relative ${IMG_CLASS}` : "contents"} data-testid="skin-visual">
      <Image
        src={K.image}
        alt="Cross-section illustration: RUBA patch on the skin surface above dermal layers"
        width={1057}
        height={379}
        className={useVideo ? "h-auto w-full" : IMG_CLASS}
      />
      {useVideo && (
        <video
          ref={videoRef}
          src={K.video.src}
          muted
          loop
          playsInline
          preload="auto"
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          tabIndex={-1}
          onLoadedData={() => setFrameReady(true)}
          onError={() => setFailed(true)}
          className={`pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-500 ${frameReady ? "opacity-100" : "opacity-0"}`}
          style={{
            // soft edge so the video melts into the ivory background like the still does
            maskImage: "radial-gradient(120% 120% at 60% 50%, #000 62%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(120% 120% at 60% 50%, #000 62%, transparent 100%)",
          }}
        />
      )}
    </div>
  );
}
