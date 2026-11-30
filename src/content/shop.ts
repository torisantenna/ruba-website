import type { Market } from "@/config/markets";
import type { ShopCategory } from "@/data/products";

/**
 * Shop listing UI copy. English from US/SG frames; Traditional Chinese from the approved
 * Taiwan frame 3872:45949. Japanese has no design yet and falls back to English.
 */
const en = {
  title: "Shop",
  tabs: { kits: "Beauty Device Kits", refill: "Refill Patches", subscription: "RUBA Subscription Plans" } as Record<ShopCategory, string>,
  totalPatches: (n: number) => `[Total patches: ${n}]`,
  /** Subscription card title suffix — Figma 4030:25514 "[60 patches]". */
  planPatches: (n: number) => `[${n} patches]`,
  perMonth: " / month",
  reviews: (n: number) => `review ${n}`,
  addToCart: "Add to cart",
  wishlist: "Save to wishlist",
  subscriptionEmpty:
    "RUBA Subscription Plans are shown in the navigation of the approved design, but plan details have not been supplied yet.",
  refillEmpty: "No refill products are listed for this market yet.",
};

const zhHant: typeof en = {
  title: "台灣商城",
  tabs: { kits: "美容儀套組", refill: "替換貼片", subscription: "RUBA 訂閱方案" },
  totalPatches: (n: number) => `[貼片總數: ${n}]`,
  planPatches: (n: number) => `[${n}片]`,
  perMonth: " / 月",
  reviews: (n: number) => `${n} 則評價`,
  addToCart: "加入購物車",
  wishlist: "加入收藏",
  subscriptionEmpty: "訂閱方案內容尚未提供。",
  refillEmpty: "此市場目前尚無替換貼片商品。",
};

export function shopCopy(market: Market) {
  return market.contentLocale === "zh-Hant" ? zhHant : en;
}
