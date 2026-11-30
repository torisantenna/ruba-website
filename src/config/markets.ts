/**
 * Market configuration — RUBA Global D2C guideline §05: exactly three markets.
 * United States is the default market on every fresh visit (no IP / browser-language detection).
 */
export type MarketCode = "us" | "tw" | "sg";

export type Market = {
  code: MarketCode;
  label: string;
  /** Country name in the market's own language (country selector) */
  nativeLabel: string;
  languageLabel: string;
  currency: "USD" | "TWD" | "SGD";
  /** Currency prefix used in every price on the site (guideline §08 formats) */
  symbol: "US$" | "NT$" | "S$";
  fractionDigits: 0 | 2;
  locale: "en-US" | "zh-TW" | "en-SG"; // BCP-47 for number/date formatting
  contentLocale: "en" | "zh-Hant";
  enabled: boolean;
};

export const markets: Record<MarketCode, Market> = {
  us: {
    code: "us",
    label: "United States",
    nativeLabel: "United States",
    languageLabel: "English (US)",
    currency: "USD",
    symbol: "US$",
    fractionDigits: 2,
    locale: "en-US",
    contentLocale: "en",
    enabled: true,
  },
  tw: {
    code: "tw",
    label: "Taiwan",
    nativeLabel: "台灣",
    languageLabel: "繁體中文",
    currency: "TWD",
    symbol: "NT$",
    fractionDigits: 0,
    locale: "zh-TW",
    contentLocale: "zh-Hant",
    enabled: true,
  },
  sg: {
    code: "sg",
    label: "Singapore",
    nativeLabel: "Singapore",
    languageLabel: "English (Singapore)",
    currency: "SGD",
    symbol: "S$",
    fractionDigits: 2,
    locale: "en-SG",
    contentLocale: "en",
    enabled: true,
  },
};

export const marketOrder: MarketCode[] = ["us", "tw", "sg"];
export const defaultMarket: MarketCode = "us";

/** US$599.00 · NT$19,000 · S$799.00 (guideline §08 currency format). */
export function formatMoney(amount: number, currency: Market["currency"]) {
  const m = Object.values(markets).find((x) => x.currency === currency) ?? markets.us;
  const n = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: m.fractionDigits,
    maximumFractionDigits: m.fractionDigits,
  }).format(Math.abs(amount));
  return `${amount < 0 ? "−" : ""}${m.symbol}${n}`;
}

export function formatPrice(amount: number, market: Market) {
  return formatMoney(amount, market.currency);
}

/** Round to the currency's smallest displayed unit. */
export function roundMoney(amount: number, market: Market) {
  const f = 10 ** market.fractionDigits;
  return Math.round(amount * f) / f;
}
