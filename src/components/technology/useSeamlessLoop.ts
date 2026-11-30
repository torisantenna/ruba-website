"use client";

import { useEffect, type RefObject } from "react";

/**
 * Seamless looping for a muted, `loop`ed video whose first seconds are an intro (e.g. the current
 * switching on). The first pass plays from 0 untouched; when the last frame is shown the video
 * returns to `loopFrom` — a keyframe measured as the closest match to the last frame — instead of
 * jumping back to the unlit first frame. The native `loop` attribute stays as the fallback.
 */
export function useSeamlessLoop(ref: RefObject<HTMLVideoElement | null>, loopFrom: number | undefined, enabled: boolean) {
  useEffect(() => {
    const v = ref.current;
    if (!v || !enabled || !loopFrom) return;
    let stopped = false;

    if ("requestVideoFrameCallback" in HTMLVideoElement.prototype) {
      let handle = 0;
      const onFrame: VideoFrameRequestCallback = (_now, meta) => {
        if (stopped) return;
        // last frame is on screen → continue from the matching frame
        if (v.duration && meta.mediaTime >= v.duration - 0.09 && !v.paused) v.currentTime = loopFrom;
        handle = v.requestVideoFrameCallback(onFrame);
      };
      handle = v.requestVideoFrameCallback(onFrame);
      return () => {
        stopped = true;
        v.cancelVideoFrameCallback(handle);
      };
    }

    const onTime = () => {
      if (v.duration && v.currentTime >= v.duration - 0.3 && !v.paused) v.currentTime = loopFrom;
    };
    v.addEventListener("timeupdate", onTime);
    return () => v.removeEventListener("timeupdate", onTime);
  }, [ref, loopFrom, enabled]);
}
