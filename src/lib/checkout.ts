/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  DEMO COMMERCE ENGINE  (guideline §08, §11)
 * ─────────────────────────────────────────────────────────────────────────────
 * Pricing, promotions, member discount, shipping, duties/tax and payment methods for the
 * three markets. Everything here runs in the browser for the presentation prototype:
 * no payment is captured and no order leaves the page. Replace with the commerce platform
 * (e.g. Shopify / Stripe) before launch — the UI consumes only the return shapes below.
 *
 * Shipping fees, thresholds and tax rules are prototype assumptions, labelled as such in the UI.
 */
import { roundMoney, type Market, type MarketCode } from "@/config/markets";
import { tierInfo } from "@/data/demo";

/* ───────── Promotions ───────── */

export type Promotion = {
  code: string;
  percentOff: number;
  label: string;
  markets: MarketCode[];
  /** RUBA Passport member coupon — needs sign-in, single use per demo session */
  memberOnly?: boolean;
  benefitId?: "coupon10";
};

export const promotions: Promotion[] = [
  { code: "RUBA10", percentOff: 10, label: "Welcome 10% off", markets: ["us", "tw", "sg"] },
  { code: "PLUS10", percentOff: 10, label: "Passport Plus coupon", markets: ["us", "tw", "sg"], memberOnly: true, benefitId: "coupon10" },
];

export type PromoResult = { ok: true; promo: Promotion } | { ok: false; reason: "empty" | "invalid" | "member" | "used" };

export function validatePromo(
  code: string,
  market: MarketCode,
  ctx: { signedIn: boolean; usedBenefits: string[] },
): PromoResult {
  const c = code.trim().toUpperCase();
  if (!c) return { ok: false, reason: "empty" };
  const promo = promotions.find((p) => p.code === c && p.markets.includes(market));
  if (!promo) return { ok: false, reason: "invalid" };
  if (promo.memberOnly && !ctx.signedIn) return { ok: false, reason: "member" };
  if (promo.benefitId && ctx.usedBenefits.includes(promo.benefitId)) return { ok: false, reason: "used" };
  return { ok: true, promo };
}

/* ───────── Shipping ───────── */

export type ShippingId = "standard" | "express";
export type ShippingOption = { id: ShippingId; price: number; minDays: number; maxDays: number; freeOver?: number };

const shippingTable: Record<MarketCode, { standard: number; freeOver: number; express: number; std: [number, number]; exp: [number, number] }> = {
  us: { standard: 15, freeOver: 150, express: 35, std: [7, 12], exp: [4, 6] },
  tw: { standard: 350, freeOver: 3000, express: 800, std: [5, 8], exp: [3, 5] },
  sg: { standard: 18, freeOver: 200, express: 40, std: [4, 7], exp: [2, 4] },
};

export function shippingOptions(market: MarketCode, merchandise: number, member: boolean): ShippingOption[] {
  const t = shippingTable[market];
  const freeStd = member || merchandise >= t.freeOver;
  return [
    { id: "standard", price: freeStd ? 0 : t.standard, minDays: t.std[0], maxDays: t.std[1], freeOver: t.freeOver },
    { id: "express", price: t.express, minDays: t.exp[0], maxDays: t.exp[1] },
  ];
}

/** Business-day ETA window from a start date. */
export function etaRange(from: Date, minDays: number, maxDays: number) {
  const add = (n: number) => {
    const d = new Date(from);
    let left = n;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) left--;
    }
    return d;
  };
  return [add(minDays), add(maxDays)] as const;
}

/* ───────── Duties & tax ───────── */

export type TaxRule = "ddp" | "included" | "gst";
/**
 * US — ships DDP from Korea: duties prepaid by RUBA, no tax line added (prototype assumption).
 * TW — 5% business tax already included in NT$ prices.
 * SG — 9% GST collected at checkout on imported low-value goods.
 */
export const taxRule: Record<MarketCode, { rule: TaxRule; rate: number }> = {
  us: { rule: "ddp", rate: 0 },
  tw: { rule: "included", rate: 0.05 },
  sg: { rule: "gst", rate: 0.09 },
};

/* ───────── Totals ───────── */

export type PricedLine = { qty: number; unitPrice: number };

export type Totals = {
  subtotal: number;
  promoDiscount: number;
  memberDiscount: number;
  shipping: number;
  tax: number;
  /** Tax already inside prices (TW) — shown for information only */
  taxIncluded: number;
  total: number;
};

export function computeTotals(
  lines: PricedLine[],
  market: Market,
  opts: { promo?: Promotion | null; member: boolean; shipping?: ShippingId | null },
): Totals {
  const r = (n: number) => roundMoney(n, market);
  const subtotal = r(lines.reduce((n, l) => n + l.qty * l.unitPrice, 0));
  const memberDiscount = opts.member ? r(subtotal * tierInfo.Plus.memberDiscountRate) : 0;
  const promoDiscount = opts.promo ? r((subtotal - memberDiscount) * (opts.promo.percentOff / 100)) : 0;
  const merchandise = Math.max(0, subtotal - memberDiscount - promoDiscount);
  const ship = opts.shipping ? shippingOptions(market.code, merchandise, opts.member).find((o) => o.id === opts.shipping) : undefined;
  const shipping = ship?.price ?? 0;
  const t = taxRule[market.code];
  const tax = t.rule === "gst" ? r((merchandise + shipping) * t.rate) : 0;
  const taxIncluded = t.rule === "included" ? r((merchandise + shipping) - (merchandise + shipping) / (1 + t.rate)) : 0;
  return { subtotal, promoDiscount, memberDiscount, shipping, tax, taxIncluded, total: r(merchandise + shipping + tax) };
}

/* ───────── Payment ───────── */

export type PaymentId = "card" | "paypal" | "applepay" | "linepay" | "jkopay" | "paynow" | "grabpay";

export const paymentMethods: Record<MarketCode, PaymentId[]> = {
  us: ["card", "paypal", "applepay"],
  tw: ["card", "linepay", "jkopay"],
  sg: ["card", "paynow", "grabpay"],
};

/** Demo test card that always declines (Figma "Payment — Declined" state). */
export const DECLINE_TEST_CARD = "4000000000000002";

export type DemoPayment = { method: PaymentId; cardNumber?: string };

export type PaymentResult = { ok: true; label: string } | { ok: false; reason: "declined" | "invalid" };

/**
 * Simulated authorisation. Never contacts a network, never stores card data:
 * only the last four digits are kept for the receipt.
 */
export async function authorizeDemoPayment(p: DemoPayment, labels: Record<PaymentId, string>): Promise<PaymentResult> {
  await new Promise((res) => setTimeout(res, 900));
  if (p.method === "card") {
    const digits = (p.cardNumber ?? "").replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) return { ok: false, reason: "invalid" };
    if (digits === DECLINE_TEST_CARD) return { ok: false, reason: "declined" };
    const brand = digits.startsWith("4") ? "Visa" : digits.startsWith("5") ? "Mastercard" : digits.startsWith("3") ? "Amex" : "Card";
    return { ok: true, label: `${brand} •••• ${digits.slice(-4)}` };
  }
  return { ok: true, label: labels[p.method] };
}

export function newOrderNumber(existing: string[], now = new Date()) {
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  let seq = 1;
  while (existing.includes(`RUBA${ymd}${String(seq).padStart(2, "0")}`)) seq++;
  return `RUBA${ymd}${String(seq).padStart(2, "0")}`;
}

export function includesDevice(slug: string) {
  return !/refill/.test(slug);
}
