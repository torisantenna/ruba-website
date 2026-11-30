import { asset } from "@/lib/basePath";
import type { MarketCode, Market } from "@/config/markets";

/**
 * DEMO MODE ONLY — guideline §10–§13.
 * TINO's baseline RUBA Passport data. This is example data for presentations and UX tests;
 * it is restored on every sign-in and never mixed with real customer records.
 * Anything the tester adds during a demo (cart, new orders, registered devices, used benefits)
 * lives in the session store (src/lib/store.tsx) and is wiped on sign-out / next sign-in.
 */

export const DEMO_MODE = true;

export type DemoProfile = {
  name: string;
  nameKo: string;
  email: string;
  memberId: string;
  tier: "Plus";
  nextTier: "Pro";
  region: MarketCode;
  memberSince: string; // ISO date
  validThru: string; // ISO date
  phone: string;
  portrait: string;
  address: Address;
};

export type Address = {
  firstName: string;
  lastName: string;
  street: string;
  apt: string;
  city: string;
  region: string;
  postal: string;
  country: MarketCode;
  phone: string;
};

/** Guideline §10 — reference account. Any well-formed test e-mail opens this same profile. */
export const DEMO_REFERENCE_EMAIL = "marineridge@gmail.com";

export const tino: DemoProfile = {
  name: "TINO",
  nameKo: "티노",
  email: DEMO_REFERENCE_EMAIL,
  memberId: "RUBA20260602",
  tier: "Plus",
  nextTier: "Pro",
  region: "us",
  memberSince: "2026-06-02",
  validThru: "2027-06-02",
  phone: "(512) 555-0148",
  portrait: asset("/images/passport/portrait.png"),
  address: {
    firstName: "Tino",
    lastName: "Kim",
    street: "1200 Barton Springs Rd",
    apt: "Apt 4B",
    city: "Austin",
    region: "TX",
    postal: "78704",
    country: "us",
    phone: "(512) 555-0148",
  },
};

/* ───────── Orders ───────── */

export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export type OrderLine = {
  slug: string;
  name: string;
  qty: number;
  unitPrice: number;
  image: string;
  /** Kits that include a RUBA device — eligible for product registration */
  includesDevice: boolean;
};

export type Order = {
  number: string;
  /** ISO timestamp */
  placedAt: string;
  market: MarketCode;
  /** Currency is frozen at purchase time (guideline §08 — never re-priced on market change). */
  currency: Market["currency"];
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  discountLabel?: string;
  memberDiscount: number;
  shipping: number;
  shippingLabel: string;
  tax: number;
  taxLabel: string;
  total: number;
  status: OrderStatus;
  email: string;
  address: Address;
  payment: string;
  delivery: { method: string; eta: string; carrier: string; tracking?: string };
  /** true = created during this demo session (deleted on sign-out) */
  demo: boolean;
};

const starterImg = asset("/images/passport/order-starter.png");
const refillImg = asset("/images/passport/order-refill.png");

export const baseOrders: Order[] = [
  {
    number: "RUBA20261121",
    placedAt: "2026-11-21T10:12:00-06:00",
    market: "us",
    currency: "USD",
    lines: [{ slug: "refill-kit", name: "Refill Kit", qty: 2, unitPrice: 229, image: refillImg, includesDevice: false }],
    subtotal: 458,
    discount: 0,
    memberDiscount: 22.9,
    shipping: 0,
    shippingLabel: "Standard international · Member free shipping",
    tax: 0,
    taxLabel: "Duties prepaid",
    total: 435.1,
    status: "Shipped",
    email: DEMO_REFERENCE_EMAIL,
    address: tino.address,
    payment: "Visa •••• 4242",
    delivery: { method: "Standard international", eta: "2026-12-03", carrier: "DHL eCommerce", tracking: "DHL 4829 1047 335" },
    demo: false,
  },
  {
    number: "RUBA20260904",
    placedAt: "2026-09-04T19:40:00-05:00",
    market: "us",
    currency: "USD",
    lines: [{ slug: "refill-kit", name: "Refill Kit", qty: 1, unitPrice: 229, image: refillImg, includesDevice: false }],
    subtotal: 229,
    discount: 0,
    memberDiscount: 11.45,
    shipping: 0,
    shippingLabel: "Standard international · Member free shipping",
    tax: 0,
    taxLabel: "Duties prepaid",
    total: 217.55,
    status: "Delivered",
    email: DEMO_REFERENCE_EMAIL,
    address: tino.address,
    payment: "PayPal",
    delivery: { method: "Standard international", eta: "2026-09-15", carrier: "DHL eCommerce", tracking: "DHL 4829 0563 120" },
    demo: false,
  },
  {
    number: "RUBA20260602",
    placedAt: "2026-06-02T14:05:00-05:00",
    market: "us",
    currency: "USD",
    lines: [{ slug: "starter-kit", name: "Starter Kit", qty: 1, unitPrice: 599, image: starterImg, includesDevice: true }],
    subtotal: 599,
    discount: 0,
    memberDiscount: 0,
    shipping: 0,
    shippingLabel: "Standard international · Free over US$150",
    tax: 0,
    taxLabel: "Duties prepaid",
    total: 599,
    status: "Delivered",
    email: DEMO_REFERENCE_EMAIL,
    address: tino.address,
    payment: "Visa •••• 4242",
    delivery: { method: "Standard international", eta: "2026-06-12", carrier: "DHL eCommerce", tracking: "DHL 4828 7710 902" },
    demo: false,
  },
];

/* ───────── Devices & warranty ───────── */

export type Device = {
  serial: string;
  name: string;
  image: string;
  purchasedAt: string; // ISO date
  warrantyUntil: string; // ISO date
  orderNumber?: string;
  routine: { label: string; done: number; goal: number }[];
  demo: boolean;
};

export const WARRANTY_YEARS = 2;

export function warrantyEnd(purchasedISO: string) {
  const d = new Date(purchasedISO);
  d.setFullYear(d.getFullYear() + WARRANTY_YEARS);
  return d.toISOString().slice(0, 10);
}

export const baseDevices: Device[] = [
  {
    serial: "RU247-00123",
    name: "RUBA Starter Kit",
    image: asset("/images/passport/device-starter.png"),
    purchasedAt: "2026-06-02",
    warrantyUntil: warrantyEnd("2026-06-02"),
    orderNumber: "RUBA20260602",
    routine: [
      { label: "Daily Care", done: 11, goal: 15 },
      { label: "Glow Up", done: 6, goal: 20 },
    ],
    demo: false,
  },
];

/* ───────── Membership benefits ───────── */

export type Benefit = {
  id: "coupon10" | "carekit" | "gift" | "freeship";
  title: string;
  subtitle: string;
  text: string;
  image: string;
  cta: string;
  /** Promo code applied at checkout when the benefit is a coupon */
  code?: string;
};

export const tierInfo = {
  Plus: {
    memberDiscountRate: 0.05,
    freeShipping: true,
    perks: ["5% member price on every order", "Free standard international shipping", "Priority A/S booking", "Refill reminder & reorder benefit"],
  },
  Pro: {
    perks: ["8% member price on every order", "Free express shipping", "Annual device care kit", "Early access to new patches"],
  },
};

export const benefits: Benefit[] = [
  {
    id: "coupon10",
    title: "10% OFF",
    subtitle: "Exclusive Coupon",
    text: "Get 10% off on your next purchase.",
    image: asset("/images/passport/benefit-coupon.png"),
    cta: "Get Coupon",
    code: "PLUS10",
  },
  {
    id: "carekit",
    title: "Free Device",
    subtitle: "Care Kit",
    text: "Keep your RUBA in the best condition.",
    image: asset("/images/passport/benefit-carekit.png"),
    cta: "Claim Benefit",
  },
  {
    id: "gift",
    title: "Special Gift",
    subtitle: "Member gift",
    text: "A special gift for our loyal members.",
    image: asset("/images/passport/benefit-gift.png"),
    cta: "Claim Benefit",
  },
  {
    id: "freeship",
    title: "Free Shipping",
    subtitle: "On all orders",
    text: "Enjoy free shipping on all orders.",
    image: asset("/images/passport/benefit-shipping.png"),
    cta: "Apply Now",
  },
];

/** Benefits already used before the demo starts (counts toward "3 / 5 this month"). */
export type BenefitUse = { id: Benefit["id"]; label: string; date: string; orderNumber?: string; demo: boolean };

export const baseBenefitUses: BenefitUse[] = [
  { id: "freeship", label: "Free Shipping", date: "2026-11-21", orderNumber: "RUBA20261121", demo: false },
  { id: "carekit", label: "Free Device Care Kit", date: "2026-11-08", demo: false },
  { id: "gift", label: "Special Gift", date: "2026-11-02", demo: false },
];

export const BENEFITS_FOR_NEXT_TIER = 5;
