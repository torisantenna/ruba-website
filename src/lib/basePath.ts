/**
 * GitHub Pages basePath helper.
 *
 * `next.config.ts` sets `basePath: "/ruba-website"` and exposes it as
 * `NEXT_PUBLIC_BASE_PATH`. Next.js applies the basePath automatically to
 * `<Link>`, `router.push()` and bundled CSS/fonts, but NOT to:
 *   - string `src` values passed to `next/image` when `images.unoptimized` is true
 *   - plain `<img>`, `<video>`, `<source>`, `poster`
 *   - inline `background-image: url(...)`
 *   - plain `<a href="/...">`
 *   - metadata image URLs
 * Use `withBasePath()` for those.
 *
 * The function is idempotent (never prefixes twice) and leaves external,
 * protocol, data/blob, hash and relative URLs untouched. In local dev
 * (`next dev`) the same basePath is active, so paths resolve identically.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export function withBasePath(path: string): string;
export function withBasePath(path: string | undefined | null): string | undefined | null;
export function withBasePath(path: string | undefined | null) {
  if (!path || !BASE_PATH) return path;
  // Only root-relative paths ("/foo"), not protocol-relative ("//cdn...")
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`) || path.startsWith(`${BASE_PATH}?`) || path.startsWith(`${BASE_PATH}#`)) {
    return path;
  }
  return `${BASE_PATH}${path}`;
}

/** Short alias for static asset paths in content/data files. */
export const asset = withBasePath;
