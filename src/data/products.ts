import { asset } from "@/lib/basePath";
import type { MarketCode } from "@/config/markets";

/**
 * Product catalogue per market, transcribed from the approved Figma Shop frames:
 *   US  — 3872:46069   SG — 3872:45827   TW — 3872:45949
 *
 * Prices, patch counts and contents are exactly as shown in Figma. Discrepancies with the
 * project brief are recorded in `flags` and in README → "Product data discrepancies".
 * Nothing here should be treated as final business data until confirmed.
 */
export type ShopCategory = "kits" | "refill" | "subscription";

export type Product = {
  slug: string;
  market: MarketCode;
  category: ShopCategory;
  name: string;
  /** e.g. "[Total patches: 20]" */
  totalPatches: number;
  /** Line under the title, e.g. "1 device" + detail */
  unitLabel: string;
  unitDetail?: string;
  price: number;
  /** "monthly" for subscription plans: price is per delivery and is shown with "/ month". */
  billing?: "monthly";
  image: string;
  imageAlt: string;
  /**
   * Kit composition shown on card hover (Shop). Figma "Kit contents" frames:
   *   US 3872:45458   SG 3872:45579   TW 3872:45700
   * Omit when no composition image exists — the card then keeps its default image.
   */
  hoverImage?: string;
  /**
   * Home "Find Your RUBA Routine" card artwork (Figma Home 3872:43903; hover = kit composition from
   * 3872:44085 / 44268 / 44451). Only the US kits have Home-specific artwork; other markets fall back
   * to `image` / `hoverImage` so Home and Shop always show the same market's product.
   */
  homeArt?: { image: string; hoverImage: string; imageAlt: string };
  /** Rating as shown in Figma — placeholder until real reviews are connected. */
  rating: { score: number; count: number; isPlaceholder: true };
  /** Short line used on the product page summary. */
  summary?: string;
  flags?: string[];
};

const placeholderRating = { score: 5.0, count: 5, isPlaceholder: true } as const;

export const products: Product[] = [
  // ───────────────────────── United States ─────────────────────────
  {
    slug: "custom-kit",
    market: "us",
    category: "kits",
    name: "Custom Kit",
    totalPatches: 20,
    unitLabel: "1 device",
    unitDetail: "10 standard + 10 choice refill patches",
    price: 499,
    image: asset("/images/shop/us-custom.png"),
    imageAlt: "Custom Kit — model applying RUBA patches with a RUBA patch sachet",
    hoverImage: asset("/images/shop/hover/us-custom.png"),
    homeArt: { image: asset("/images/home/kit-custom.png"), hoverImage: asset("/images/home/kit-custom-contents.png"), imageAlt: "Custom Kit — Your Skin. Your Routine." },
    rating: placeholderRating,
    summary: "Start your routine with the RUBA device and 20 patches.",
    flags: [
      "Figma 'What's Included' lists Core-Active Patches × 10 while the kit is sold as 20 patches.",
    ],
  },
  {
    slug: "routine-kit",
    market: "us",
    category: "kits",
    name: "Routine Kit",
    totalPatches: 40,
    unitLabel: "1 device",
    unitDetail: "40 refill patches",
    price: 639,
    image: asset("/images/shop/us-routine.png"),
    imageAlt: "Routine Kit — model wearing RUBA with three patch sachets",
    hoverImage: asset("/images/shop/hover/us-routine.png"),
    homeArt: { image: asset("/images/home/kit-routine.png"), hoverImage: asset("/images/home/kit-routine-contents.png"), imageAlt: "Routine Kit — Make Care a Ritual" },
    rating: placeholderRating,
  },
  {
    slug: "gift-kit",
    market: "us",
    category: "kits",
    name: "Gift Kit",
    totalPatches: 20,
    unitLabel: "1 device",
    unitDetail: "20 refill patches",
    price: 599,
    image: asset("/images/shop/us-gift.png"),
    imageAlt: "Gift Kit — RUBA shopping bag and gift box with ribbon",
    hoverImage: asset("/images/shop/hover/us-gift.png"),
    rating: placeholderRating,
  },
  {
    slug: "starter-kit",
    market: "us",
    category: "kits",
    name: "Starter Kit",
    totalPatches: 30,
    unitLabel: "1 device",
    unitDetail: "30 refill patches",
    price: 599,
    image: asset("/images/shop/us-starter.png"),
    imageAlt: "Starter Kit — model wearing RUBA patches on both cheeks",
    hoverImage: asset("/images/shop/hover/us-starter.png"),
    homeArt: { image: asset("/images/home/kit-starter.png"), hoverImage: asset("/images/home/kit-starter-contents.png"), imageAlt: "Starter Kit — Your Journey Starts Here" },
    rating: placeholderRating,
  },
  {
    slug: "refill-kit",
    market: "us",
    category: "refill",
    name: "Refill Kit",
    totalPatches: 60,
    unitLabel: "60 replacement patches",
    price: 229,
    image: asset("/images/shop/us-refill.png"),
    imageAlt: "Refill Kit — RUBA patch sachets on a tray",
    hoverImage: asset("/images/shop/hover/us-refill.png"),
    homeArt: { image: asset("/images/home/kit-refill.png"), hoverImage: asset("/images/home/kit-refill-contents.png"), imageAlt: "Refill Kit — Keep Your Ritual Going" },
    rating: placeholderRating,
    flags: [
      "Brief lists the Refill Kit as 50 patches; US Figma shows 60.",
      "Home page Figma shows the Refill Kit at $299; Shop page shows $229 (Shop value used).",
    ],
  },

  {
    slug: "subscription-plan",
    market: "us",
    category: "subscription",
    name: "Subscription Plan",
    totalPatches: 60,
    unitLabel: "Monthly delivery",
    unitDetail: "60 refill patches",
    price: 195,
    billing: "monthly",
    image: asset("/images/shop/us-subscription.png"),
    imageAlt: "Subscription Plan — model opening a RUBA box of refill patches",
    hoverImage: asset("/images/shop/hover/us-subscription.png"),
    rating: placeholderRating,
    summary: "Monthly delivery of 60 refill patches.",
    flags: ["Figma shows the plan card and price only; delivery cycle options, cancellation and billing policy are not defined yet."],
  },

  // ───────────────────────── Singapore ─────────────────────────
  {
    slug: "travel-kit",
    market: "sg",
    category: "kits",
    name: "Travel Kit",
    totalPatches: 15,
    unitLabel: "1 device",
    unitDetail: "10 patches + 5 bonus patches",
    price: 749,
    image: asset("/images/shop/sg-travel.png"),
    imageAlt: "Travel Kit — RUBA pouch and patches on an airplane tray table",
    hoverImage: asset("/images/shop/hover/sg-travel.png"),
    rating: placeholderRating,
    flags: ["Brief lists the Travel Kit with 5 patches; SG Figma shows 15 (10 + 5 bonus)."],
  },
  {
    slug: "premium-kit",
    market: "sg",
    category: "kits",
    name: "Premium Kit",
    totalPatches: 40,
    unitLabel: "1 device",
    unitDetail: "30 patches + 10 bonus patches",
    price: 819,
    image: asset("/images/shop/sg-premium.png"),
    imageAlt: "Premium Kit — model wearing a RUBA patch",
    hoverImage: asset("/images/shop/hover/sg-premium.png"),
    rating: placeholderRating,
  },
  {
    slug: "starter-kit",
    market: "sg",
    category: "kits",
    name: "Starter Kit",
    totalPatches: 30,
    unitLabel: "1 device",
    unitDetail: "30 refill patches",
    price: 729,
    image: asset("/images/shop/sg-starter.png"),
    imageAlt: "Starter Kit — model wearing RUBA patches on both cheeks",
    hoverImage: asset("/images/shop/hover/us-starter.png"),
    rating: placeholderRating,
  },
  {
    slug: "gift-kit",
    market: "sg",
    category: "kits",
    name: "Gift Kit",
    totalPatches: 20,
    unitLabel: "1 device",
    unitDetail: "20 refill patches",
    price: 769,
    image: asset("/images/shop/sg-gift.png"),
    imageAlt: "Gift Kit — RUBA shopping bag and gift box with ribbon",
    hoverImage: asset("/images/shop/hover/us-gift.png"),
    rating: placeholderRating,
  },
  {
    slug: "refill-kit",
    market: "sg",
    category: "refill",
    name: "Refill Kit",
    totalPatches: 50,
    unitLabel: "50 replacement patches",
    price: 149,
    image: asset("/images/shop/sg-refill.png"),
    imageAlt: "Refill Kit — RUBA patch sachets on a tray",
    hoverImage: asset("/images/shop/hover/us-refill.png"),
    rating: placeholderRating,
  },

  {
    slug: "subscription-plan",
    market: "sg",
    category: "subscription",
    name: "Subscription Plan",
    totalPatches: 60,
    unitLabel: "Monthly delivery",
    unitDetail: "60 refill patches",
    price: 259,
    billing: "monthly",
    image: asset("/images/shop/sg-subscription.png"),
    imageAlt: "Subscription Plan — model opening a RUBA box of refill patches",
    hoverImage: asset("/images/shop/hover/us-subscription.png"),
    rating: placeholderRating,
    summary: "Monthly delivery of 60 refill patches.",
    flags: ["Figma shows the plan card and price only; delivery cycle options, cancellation and billing policy are not defined yet."],
  },

  // ───────────────────────── Taiwan (Traditional Chinese, as designed) ─────────────────────────
  {
    slug: "value-set",
    market: "tw",
    category: "kits",
    name: "超值組合",
    totalPatches: 5,
    unitLabel: "1 台美容儀",
    unitDetail: "5 片貼片",
    price: 17900,
    image: asset("/images/shop/tw-value.png"),
    imageAlt: "超值組合 — 手持 RUBA 美容儀的模特兒",
    hoverImage: asset("/images/shop/hover/tw-value.png"),
    rating: placeholderRating,
  },
  {
    slug: "family-set",
    market: "tw",
    category: "kits",
    name: "家庭共享組合",
    totalPatches: 20,
    unitLabel: "1 台美容儀",
    unitDetail: "20 片貼片",
    price: 19900,
    image: asset("/images/shop/tw-family.png"),
    imageAlt: "家庭共享組合 — 兩位模特兒與 RUBA 美容儀",
    hoverImage: asset("/images/shop/hover/tw-family.png"),
    rating: placeholderRating,
  },
  {
    slug: "duo-set",
    market: "tw",
    category: "kits",
    name: "雙人組合",
    totalPatches: 20,
    unitLabel: "2 台美容儀",
    unitDetail: "每包 10 片，共 2 包",
    price: 36900,
    image: asset("/images/shop/tw-duo.png"),
    imageAlt: "雙人組合 — 兩位配戴 RUBA 的模特兒",
    hoverImage: asset("/images/shop/hover/tw-duo.png"),
    rating: placeholderRating,
  },
  {
    slug: "starter-set",
    market: "tw",
    category: "kits",
    name: "入門組合",
    totalPatches: 10,
    unitLabel: "1 台美容儀",
    unitDetail: "10 片貼片",
    price: 18500,
    image: asset("/images/shop/tw-starter.png"),
    imageAlt: "入門組合 — 配戴 RUBA 貼片的模特兒",
    hoverImage: asset("/images/shop/hover/tw-starter.png"),
    rating: placeholderRating,
  },
  {
    slug: "gift-set",
    market: "tw",
    category: "kits",
    name: "送禮組合",
    totalPatches: 20,
    unitLabel: "1 台美容儀",
    unitDetail: "20 片貼片",
    price: 19900,
    image: asset("/images/shop/tw-gift.png"),
    imageAlt: "送禮組合 — RUBA 禮盒與購物袋",
    hoverImage: asset("/images/shop/hover/tw-gift.png"),
    rating: placeholderRating,
  },
  {
    slug: "subscription-plan",
    market: "tw",
    category: "subscription",
    name: "定期訂閱方案",
    totalPatches: 60,
    unitLabel: "每月配送",
    unitDetail: "60片替換貼片",
    price: 6299,
    billing: "monthly",
    image: asset("/images/shop/tw-subscription.png"),
    imageAlt: "定期訂閱方案 — 打開 RUBA 替換貼片禮盒的模特兒",
    hoverImage: asset("/images/shop/hover/us-subscription.png"),
    rating: placeholderRating,
    summary: "每月配送 60 片替換貼片。",
    flags: ["Figma shows the plan card and price only; delivery cycle options, cancellation and billing policy are not defined yet."],
  },
];

export function productsFor(market: MarketCode, category?: ShopCategory) {
  return products.filter((p) => p.market === market && (!category || p.category === category));
}

export function findProduct(market: MarketCode, slug: string) {
  return products.find((p) => p.market === market && p.slug === slug);
}

/**
 * Products featured on Home ("Find Your RUBA Routine", 4 cards). Slugs only — every field shown on
 * Home (name, price, currency, images, link) comes from `products` above, the same records Shop uses.
 *   US — the four kits in Figma Home 3872:43903.
 *   SG / TW — no Home frame exists for these markets, so the first four cards of that market's Shop
 *   "Beauty Device Kits" tab are used (Figma SG 3872:45827 / TW 3872:45949 order).
 */
const homeLineup: Record<MarketCode, string[]> = {
  us: ["starter-kit", "routine-kit", "custom-kit", "refill-kit"],
  sg: productsFor("sg").filter((p) => p.category !== "subscription").slice(0, 4).map((p) => p.slug),
  tw: productsFor("tw").filter((p) => p.category !== "subscription").slice(0, 4).map((p) => p.slug),
};

export function homeProductsFor(market: MarketCode): Product[] {
  return homeLineup[market].map((slug) => findProduct(market, slug)).filter((p): p is Product => !!p);
}

/** Cart line identity is market + slug so prices never mix across markets. */
export const productKey = (p: Pick<Product, "market" | "slug">) => `${p.market}:${p.slug}`;
