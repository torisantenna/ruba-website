/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ImgHTMLAttributes } from "react";
import { preload } from "react-dom";
import { BASE_PATH, withBasePath } from "@/lib/basePath";
import manifest from "@/lib/image-manifest.json";

/**
 * Drop-in replacement for `next/image` on this static-export site.
 *
 * With `images.unoptimized: true` (required for GitHub Pages) next/image emits a
 * single `src` and no `srcset`, so every device downloads the same file. This
 * component keeps the same props and the same rendered <img> (classes, fill
 * positioning, lazy loading, priority) but wraps it in a <picture> whose WebP
 * <source> lists responsive variants from `scripts/optimize-images.mjs`.
 * The original PNG remains the <img src> fallback, so existing URLs keep working.
 *
 * <picture> uses `display: contents`, so it never takes part in layout: the <img>
 * remains the flex/grid item exactly as before.
 */
type Entry = { w: number; h: number; maxW: number; master: boolean; srcSet: [number, string][] };
const MANIFEST = manifest as unknown as Record<string, Entry>;

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "srcSet"> & {
  src: string;
  alt: string;
  width?: number | `${number}`;
  height?: number | `${number}`;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
};

function lookup(src: string): Entry | undefined {
  const key = BASE_PATH && src.startsWith(`${BASE_PATH}/`) ? src.slice(BASE_PATH.length) : src;
  return MANIFEST[key];
}

export function responsiveSrcSet(src: string): string | undefined {
  const e = lookup(src);
  return e ? e.srcSet.map(([w, p]) => `${withBasePath(p)} ${w}w`).join(", ") : undefined;
}

export default function ResponsiveImage({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  sizes,
  loading,
  decoding = "async",
  style,
  fetchPriority,
  ...rest
}: Props) {
  const entry = lookup(src);
  const w = width !== undefined ? Number(width) : undefined;
  const srcSet = responsiveSrcSet(src);
  // Default `sizes` mirrors next/image: 100vw for fill; otherwise the declared CSS width, capped by the viewport.
  const resolvedSizes = sizes ?? (fill ? "100vw" : w ? `(min-width: ${w}px) ${w}px, 100vw` : undefined);

  if (priority && srcSet) {
    preload(src, { as: "image", imageSrcSet: srcSet, imageSizes: resolvedSizes, fetchPriority: "high", type: "image/webp" } as Parameters<typeof preload>[1]);
  }

  const imgStyle: CSSProperties = fill
    ? { position: "absolute", height: "100%", width: "100%", left: 0, top: 0, right: 0, bottom: 0, color: "transparent", ...style }
    : { color: "transparent", ...style };

  const img = (
    <img
      {...rest}
      alt={alt}
      src={src}
      width={fill ? undefined : w}
      height={fill ? undefined : height !== undefined ? Number(height) : undefined}
      loading={loading ?? (priority ? "eager" : "lazy")}
      fetchPriority={fetchPriority ?? (priority ? "high" : undefined)}
      decoding={decoding}
      data-nimg={fill ? "fill" : "1"}
      style={imgStyle}
    />
  );

  if (!entry || !srcSet) return img;
  return (
    <picture style={{ display: "contents" }}>
      {/* display:none keeps <source> out of flex/grid layout; source selection ignores CSS */}
      <source type="image/webp" srcSet={srcSet} sizes={resolvedSizes} style={{ display: "none" }} />
      {img}
    </picture>
  );
}
