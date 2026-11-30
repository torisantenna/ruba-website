/**
 * Pure translation helpers (no React) — see ./index.ts for how localisation works.
 */
import type { Market } from "@/config/markets";
import { enSG } from "./dictionaries/en-SG";
import { zhTW } from "./dictionaries/zh-TW";

export type Lang = Market["locale"];

const dictionaries: Record<Lang, Record<string, string> | null> = {
  "en-US": null,
  "en-SG": enSG,
  "zh-TW": zhTW,
};

const reported = new Set<string>();

export function translate(text: string, lang: Lang): string {
  const dict = dictionaries[lang];
  if (!dict) return text;
  const hit = dict[text];
  if (hit !== undefined) return hit;
  if (
    process.env.NODE_ENV !== "production" &&
    lang === "zh-TW" &&
    /[A-Za-z]{3}/.test(text) &&
    !/^[/#]|^https?:|\.(png|jpe?g|webp|mp4)$/.test(text) &&
    !reported.has(text)
  ) {
    reported.add(text);
    console.warn(`[i18n] missing zh-TW: ${JSON.stringify(text)}`);
  }
  return text;
}

const cache: Record<Lang, WeakMap<object, unknown>> = {
  "en-US": new WeakMap(),
  "en-SG": new WeakMap(),
  "zh-TW": new WeakMap(),
};

/** Deep-translate every string inside a content object (asset paths and hrefs have no entries, so they pass through). */
export function localize<T>(value: T, lang: Lang): T {
  if (lang === "en-US") return value;
  if (typeof value === "string") return translate(value, lang) as T;
  if (!value || typeof value !== "object") return value;
  const memo = cache[lang];
  const hit = memo.get(value as object);
  if (hit) return hit as T;
  let out: unknown;
  if (Array.isArray(value)) out = value.map((v) => localize(v, lang));
  else {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) o[k] = localize(v, lang);
    out = o;
  }
  memo.set(value as object, out);
  return out as T;
}

/** Translate a template with `{name}` placeholders, so word order can change per language. */
export function format(template: string, vars: Record<string, string | number>, lang: Lang) {
  return translate(template, lang).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

