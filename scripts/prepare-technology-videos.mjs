#!/usr/bin/env node
/**
 * Re-encode the five ORIGINAL Technology-page videos for the web (reproduces public/videos/technology/).
 *
 *   node scripts/prepare-technology-videos.mjs \
 *     --device  RUBA_Device_Video03.mp4 \
 *     --patch   "제목 없음 - 2026년 11월 29일 23.11.55_1.mp4" \
 *     --contact "제목 없음 - 2026년 11월 29일 23.11.55_2.mp4" \
 *     --microcurrent hf_20261129_141523_7dbe74fb-3f1d-4a37-9732-a592f9e8f671.mp4 \
 *     --skin    hf_20261129_143532_01ca6a87-7be2-4af1-a2d8-6e33a831d8ab_2.mp4
 *
 * Structure videos (scrubbed with currentTime, forwards and backwards):
 *   880 × 880 (2× the 440 px slot), every frame a keyframe (-g 1) so any seek decodes one frame.
 * Looping videos (microcurrent, skin): original 1280 × 720, 2 s GOP plus a forced keyframe at the
 *   seamless-loop point used by `loopFrom` in src/content/technology.ts.
 * All: H.264 High, CRF 18, preset slow, yuv420p, original frame rate and BT.709 colour, no audio,
 *   faststart. Plus the first frame as a JPEG poster.
 * Measured against the originals: SSIM 0.996–0.9996, PSNR 51–59 dB; identical frame counts.
 *
 * Requires ffmpeg on PATH.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const arg = (k) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const out = resolve("public/videos/technology");
mkdirSync(out, { recursive: true });

const ff = (a) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], { stdio: "inherit" });
const common = ["-map", "0:v:0", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart"];

const jobs = [
  { key: "device", name: "structure-device", scrub: true },
  { key: "patch", name: "structure-patch", scrub: true },
  { key: "contact", name: "structure-contact", scrub: true },
  { key: "microcurrent", name: "microcurrent", loopKey: "4.666667" },
  { key: "skin", name: "skin", loopKey: "4.041667" },
];

for (const j of jobs) {
  const src = arg(j.key);
  if (!src || !existsSync(src)) {
    console.error(`missing --${j.key} <file>`);
    process.exit(1);
  }
  const mp4 = resolve(out, `${j.name}.mp4`);
  const poster = resolve(out, `${j.name}-poster.jpg`);
  if (j.scrub) {
    ff(["-i", src, "-vf", "scale=880:880:flags=lanczos", ...common, "-g", "1", "-keyint_min", "1", "-sc_threshold", "0", "-bf", "0", mp4]);
    ff(["-i", src, "-vf", "scale=880:880:flags=lanczos", "-frames:v", "1", "-q:v", "2", poster]);
  } else {
    ff(["-i", src, ...common, "-g", "48", "-force_key_frames", j.loopKey, mp4]);
    ff(["-i", src, "-frames:v", "1", "-q:v", "2", poster]);
  }
  console.log(`wrote ${mp4}`);
}
