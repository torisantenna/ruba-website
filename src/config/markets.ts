/**
 * Market configuration. The Figma file contains US / Singapore / Taiwan variants of the
 * Shop page; Japan is listed in the brief as a future market (no design yet).
 *
 * Only English copy exists in the approved design. Taiwan is configured for Traditional
 * Chinese (zh-Hant) but falls back to English until a localized design is supplied.
 */
export type MarketCode = "us" | "sg" | "tw" | "jp";

export type Market = {
  code: MarketCode;
  label: string;
  currency: "USD" | "SGD" | "TWD" | "JPY";
  locale: string; // BCP-47 for number/currency formatting
  contentLocale: "en" | "zh-Hant" | "ja";
  enabled: boolean;
};

export const markets: Record<MarketCode, Market> = {
  us: { code: "us", label: "United States", currency: "USD", locale: "en-US", contentLocale: "en", enabled: true },
  sg: { code: "sg", label: "Singapore", currency: "SGD", locale: "en-SG", contentLocale: "en", enabled: true },
  tw: { code: "tw", label: "Taiwan", currency: "TWD", locale: "zh-TW", contentLocale: "zh-Hant", enabled: true },
  jp: { code: "jp", label: "Japan", currency: "JPY", locale: "ja-JP", contentLocale: "ja", enabled: false },
};

export const defaultMarket: MarketCode = "us";

export function formatPrice(amount: number, market: Market) {
  return new Intl.NumberFormat(market.locale, {
    style: "currency",
    currency: market.currency,
    maximumFractionDigits: market.currency === "TWD" || market.currency === "JPY" ? 0 : 0,
  }).format(amount);
}
