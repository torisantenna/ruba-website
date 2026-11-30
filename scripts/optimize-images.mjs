#!/usr/bin/env node
/**
 * RUBA responsive image pipeline
 * ------------------------------------------------------------------
 * For every raster in public/images/** this script writes responsive WebP
 * variants to public/images/_r/** and a manifest consumed by
 * src/components/ui/ResponsiveImage.tsx (which emits <picture>/srcset).
 *
 * Source selection (never upscales):
 *   1. assets/image-masters/<same relative path, any of .png/.jpg/.jpeg/.webp/.tif>
 *      → a higher-resolution master of the SAME crop / aspect ratio
 *        (e.g. a Figma export at 2× or 3×, or the photographer's original).
 *   2. otherwise the file in public/images itself.
 *   Variants are produced only at widths ≤ the source's intrinsic width.
 *
 * Encoding:
 *   - clinical before/after evidence (ba-*)  → lossless WebP (pixel-exact, no AI, no sharpening)
 *   - small icons / flat graphics (≤ 200px)  → lossless WebP
 *   - photographs                            → WebP q90, alpha kept at 100
 *   Resizing uses Lanczos3 with no additional sharpening.
 *
 * The original PNG stays in place and remains the <img src> fallback, so
 * every existing URL (Open Graph, metadata, links) keeps resolving.
 *
 *   npm run images          # incremental
 *   npm run images -- --force
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PUBLIC_IMAGES = path.join(ROOT, "public/images");
const OUT_DIR = path.join(PUBLIC_IMAGES, "_r");
const MASTERS = path.join(ROOT, "assets/image-masters");
const MANIFEST = path.join(ROOT, "src/lib/image-manifest.json");
const FORCE = process.argv.includes("--force");

/** Candidate widths; real ladders are filtered to ≤ source width, plus the source width itself. */
const LADDER = [320, 480, 640, 828, 1080, 1280, 1440, 1920, 2400, 2880];
const MASTER_EXT = [".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff"];

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (p === OUT_DIR) continue;
      out.push(...(await walk(p)));
    } else if (/\.(png|jpe?g)$/i.test(e.name)) out.push(p);
  }
  return out;
}

async function exists(p) {
  try {
    return await fs.stat(p);
  } catch {
    return null;
  }
}

async function findMaster(rel) {
  const base = rel.replace(/\.[^.]+$/, "");
  for (const ext of MASTER_EXT) {
    const p = path.join(MASTERS, base + ext);
    if (await exists(p)) return p;
  }
  return null;
}

function encoderFor(rel, width) {
  const name = path.basename(rel);
  if (/^ba-/.test(name)) return { lossless: true, effort: 6 };
  if (width <= 200) return { lossless: true, effort: 6 };
  return { quality: 90, alphaQuality: 100, smartSubsample: true, effort: 6 };
}

const manifest = {};
const report = [];
const files = (await walk(PUBLIC_IMAGES)).sort();

for (const file of files) {
  const rel = path.relative(PUBLIC_IMAGES, file).split(path.sep).join("/");
  const display = await sharp(file).metadata();
  const masterPath = await findMaster(rel);
  let src = file;
  let meta = display;
  if (masterPath) {
    const m = await sharp(masterPath).metadata();
    const ratioA = display.width / display.height;
    const ratioB = m.width / m.height;
    if (Math.abs(ratioA - ratioB) / ratioA > 0.01) {
      console.warn(`! master aspect mismatch, ignored: ${rel} (${display.width}x${display.height} vs ${m.width}x${m.height})`);
    } else if (m.width <= display.width) {
      console.warn(`! master not larger than display file, ignored: ${rel}`);
    } else {
      src = masterPath;
      meta = m;
    }
  }

  const srcW = meta.width;
  const widths = [...new Set([...LADDER.filter((w) => w < srcW), srcW])].sort((a, b) => a - b);
  const srcStat = await fs.stat(src);
  const entries = [];
  for (const w of widths) {
    const outRel = `_r/${rel.replace(/\.[^.]+$/, "")}-${w}.webp`;
    const outAbs = path.join(PUBLIC_IMAGES, outRel);
    const outStat = await exists(outAbs);
    if (FORCE || !outStat || outStat.mtimeMs < srcStat.mtimeMs) {
      await fs.mkdir(path.dirname(outAbs), { recursive: true });
      await sharp(src)
        .resize({ width: w, kernel: "lanczos3", withoutEnlargement: true })
        .webp(encoderFor(rel, w))
        .toFile(outAbs);
    }
    entries.push([w, `/images/${outRel}`]);
  }
  manifest[`/images/${rel}`] = {
    w: display.width,
    h: display.height,
    maxW: srcW,
    master: Boolean(src !== file),
    srcSet: entries,
  };
  report.push({ rel, display: `${display.width}x${display.height}`, source: `${meta.width}x${meta.height}`, master: src !== file, variants: widths.join(",") });
}

// Remove variants no longer referenced (e.g. after a higher-res master changed the ladder).
const referenced = new Set(Object.values(manifest).flatMap((e) => e.srcSet.map(([, p]) => path.join(ROOT, "public", p))));
for (const f of await (async function list(d) {
  const r = [];
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) r.push(...(await list(p)));
    else r.push(p);
  }
  return r;
})(OUT_DIR)) {
  if (!referenced.has(f)) await fs.unlink(f);
}

await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 0) + "\n");
console.log(`images: ${files.length}, with higher-res master: ${report.filter((r) => r.master).length}`);
console.log(`manifest → ${path.relative(ROOT, MANIFEST)}`);
