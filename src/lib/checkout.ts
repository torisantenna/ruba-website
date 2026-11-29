/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CHECKOUT INTEGRATION BOUNDARY
 * ─────────────────────────────────────────────────────────────────────────────
 * No commerce backend or payment provider is connected. Everything up to this
 * boundary is real front-end behaviour (cart, validation, step flow). Everything
 * past it must be supplied by the commerce platform (e.g. Shopify, Stripe):
 *
 *   • promotions / coupon validation        → validatePromo()
 *   • shipping rates, duties, tax           → quoteShipping()
 *   • payment authorisation + order creation → placeOrder()
 *
 * These functions deliberately never fabricate success. Replace their bodies
 * with real API calls; the UI already handles the returned states.
 */
import type { CartLine } from "@/lib/store";
import type { MarketCode } from "@/config/markets";

export type Promotion = { code: string; percentOff?: number; amountOff?: number; markets: MarketCode[] };

/**
 * Approved promotions. Intentionally empty — the "RUBA10 · 10% off" shown in Figma is
 * labelled "sample promotion" in the design. Add real campaigns here (or fetch them).
 */
export const promotions: Promotion[] = [];

export type PromoResult = { ok: true; promo: Promotion } | { ok: false; reason: string };

export function validatePromo(code: string, market: MarketCode): PromoResult {
  const c = code.trim().toUpperCase();
  if (!c) return { ok: false, reason: "Enter a promo code." };
  const promo = promotions.find((p) => p.code === c && p.markets.includes(market));
  return promo ? { ok: true, promo } : { ok: false, reason: "This code isn’t valid or can’t be used with your cart." };
}

export function discountFor(promo: Promotion | null, subtotal: number) {
  if (!promo) return 0;
  if (promo.percentOff) return Math.round(subtotal * promo.percentOff) / 100;
  return Math.min(promo.amountOff ?? 0, subtotal);
}

export type ShippingQuote = { status: "unavailable"; message: string };

/** Shipping, duties and tax come from the commerce backend. */
export function quoteShipping(): ShippingQuote {
  return { status: "unavailable", message: "Calculated at checkout once a shipping provider is connected." };
}

export type PlaceOrderResult = { ok: false; reason: "payment_provider_not_connected" };

/** Never returns a successful order until a real payment provider is wired in. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function placeOrder(lines: CartLine[]): Promise<PlaceOrderResult> {
  return { ok: false, reason: "payment_provider_not_connected" };
}
