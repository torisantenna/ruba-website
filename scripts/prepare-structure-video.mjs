#!/usr/bin/env node
/**
 * Prepare the ORIGINAL RUBA product-disassembly video for the Technology → Product Structure explorer.
 *
 *   node scripts/prepare-structure-video.mjs path/to/original.mp4 [--freeze-noise 0.003] [--freeze-min 0.25]
 *
 * 1. Reads the source with ffprobe (resolution / fps / duration are kept as-is).
 * 2. Finds the stage timestamps by measuring where the animation HOLDS (ffmpeg freezedetect):
 *    stage 00 = first frame, then one timestamp per hold. Nothing is guessed: if the number of
 *    holds found does not match the 3 component stages, the script prints what it found and stops,
 *    so you can adjust the thresholds or read the times manually.
 * 3. Re-encodes to all-intra H.264 (every frame a keyframe) so currentTime scrubbing is instant
 *    and smooth in BOTH directions — same resolution, frame rate and aspect ratio, no audio,
 *    faststart → public/videos/ruba-structure.mp4
 * 4. Extracts frame 0 as the poster → public/videos/ruba-structure-poster.jpg
 * 5. Prints the snippet to paste into src/content/technology.ts.
 *
 * Requires ffmpeg + ffprobe on PATH.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--"));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
if (!input || !existsSync(input)) {
  console.error("Usage: node scripts/prepare-structure-video.mjs <original.mp4>");
  process.exit(1);
}
const COMPONENT_STAGES = ["patch", "device", "contact"]; // video order after the assembled frame
const noise = opt("freeze-noise", 0.003);
const minHold = opt("freeze-min", 0.25);

const probe = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", input]).toString(),
);
const { width, height, r_frame_rate } = probe.streams[0];
const duration = Number(probe.format.duration);
console.log(`Source: ${width}×${height} @ ${r_frame_rate} fps, ${duration.toFixed(3)} s`);

// --- holds ---
const fd = spawnSync("ffmpeg", ["-hide_banner", "-i", input, "-vf", `freezedetect=n=${noise}:d=${minHold}`, "-map", "0:v:0", "-f", "null", "-"], { encoding: "utf8" });
const log = fd.stderr;
const starts = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const ends = [...log.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => Number(m[1]));
const holds = starts.map((s, i) => ({ start: s, end: ends[i] ?? duration }));
console.log("Holds found:", holds.map((h) => `${h.start.toFixed(3)}–${h.end.toFixed(3)}`).join(", ") || "none");

// a hold that starts at 0 is the assembled intro, not a component stage
const componentHolds = holds.filter((h) => h.start > 0.05);
if (componentHolds.length !== COMPONENT_STAGES.length) {
  console.error(
    `\nExpected ${COMPONENT_STAGES.length} holds (PATCH, DEVICE, CONTACT) but found ${componentHolds.length}.` +
      `\nAdjust --freeze-noise / --freeze-min, or read the pause times in a video editor and set them manually.`,
  );
  process.exit(2);
}
// pause on the first fully-settled frame of each hold
const times = [0, ...componentHolds.map((h) => Number(h.start.toFixed(3)))];

// --- encode ---
const outDir = resolve("public/videos");
mkdirSync(outDir, { recursive: true });
const out = resolve(outDir, "ruba-structure.mp4");
const poster = resolve(outDir, "ruba-structure-poster.jpg");
execFileSync(
  "ffmpeg",
  ["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-map", "0:v:0", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "1", "-keyint_min", "1", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
  { stdio: "inherit" },
);
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-frames:v", "1", "-q:v", "2", poster], { stdio: "inherit" });
console.log(`\nWrote ${out}\nWrote ${poster}`);

console.log(`
Paste into src/content/technology.ts → structure:
  stages: default ${times[0]}, ${COMPONENT_STAGES.map((k, i) => `${k} ${times[i + 1]}`).join(", ")}
  video: { src: asset("/videos/ruba-structure.mp4"), poster: asset("/videos/ruba-structure-poster.jpg") }
`);
