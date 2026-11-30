"use client";

/**
 * Site-wide localisation (guideline §07): every page follows the selected market.
 *
 *  - United States → American English (the source copy in src/content, src/config and components)
 *  - Singapore     → Singapore English: British spelling throughout; light, natural Singlish only in
 *                    marketing / lifestyle / promo lines. Product facts, clinical results, how-to,
 *                    safety and payment copy stay in clear standard Singapore English.
 *  - Taiwan        → Traditional Chinese (Taiwan usage), never Simplified.
 *
 * The US English text is the key. `dictionaries/en-SG.ts` and `dictionaries/zh-TW.ts` hold the
 * translations, managed separately per market. A string with no entry falls back to the US text,
 * so a missing translation never breaks a page (it is reported in development).
 *
 * Commerce / account / Passport copy keeps its own structured per-market file (src/content/commerce.ts).
 */
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { format, localize, translate } from "./core";

export { format, localize, translate, type Lang } from "./core";

/** `t("US text")` for inline strings, `f("{n} items", { n })` for templates, `L(contentObject)` for content modules. */
export function useT() {
  const { market } = useStore();
  const lang = market.locale;
  return useMemo(
    () => ({
      lang,
      market,
      zh: lang === "zh-TW",
      t: (text: string) => translate(text, lang),
      f: (template: string, vars: Record<string, string | number>) => format(template, vars, lang),
      L: <T,>(value: T) => localize(value, lang),
    }),
    [lang, market],
  );
}
