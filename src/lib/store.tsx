"use client";

/**
 * Global client state — guideline §06, §10–§12, §19.
 *
 *  • Market (country / language / currency): in-memory only. Every fresh load — refresh,
 *    re-opened link, new tab or window — starts on United States · English · USD. Internal
 *    navigation (Next.js <Link>, back/forward) keeps the selection because the app never reloads.
 *  • Demo session (sign-in, cart, demo orders, registered devices, used benefits): sessionStorage,
 *    so a refresh keeps the tester signed in, while a new tab/window starts clean.
 *    Kept separate from the market so a refresh resets the country without signing out.
 *  • Sign-out wipes everything the tester added; sign-in restores TINO's baseline (src/data/demo.ts).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultMarket, markets, type Market, type MarketCode } from "@/config/markets";
import { findProduct, type Product } from "@/data/products";
import {
  baseBenefitUses,
  baseDevices,
  baseOrders,
  tino,
  warrantyEnd,
  type BenefitUse,
  type Device,
  type Order,
} from "@/data/demo";
import type { Promotion } from "@/lib/checkout";

export type CartLine = {
  market: MarketCode;
  slug: string;
  qty: number;
  /** Custom Kit: the concern-specific patch chosen in "Personalize Your Care" */
  option?: string;
};

type Session = {
  signedIn: boolean;
  email: string | null;
  cart: CartLine[];
  promoCode: string | null;
  orders: Order[];
  devices: Device[];
  benefitUses: BenefitUse[];
};

const emptySession: Session = {
  signedIn: false,
  email: null,
  cart: [],
  promoCode: null,
  orders: [],
  devices: [],
  benefitUses: [],
};

type Store = {
  market: Market;
  setMarket: (code: MarketCode) => boolean;
  /** true while a payment is being authorised — market switching is frozen (guideline §06) */
  checkoutLocked: boolean;
  setCheckoutLocked: (v: boolean) => void;

  lines: (CartLine & { product: Product })[];
  count: number;
  subtotal: number;
  add: (slug: string, qty?: number, option?: string) => void;
  setQty: (slug: string, qty: number, option?: string) => void;
  remove: (slug: string, option?: string) => void;
  clear: () => void;
  promoCode: string | null;
  setPromoCode: (code: string | null) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;

  signedIn: boolean;
  email: string | null;
  signIn: (email: string) => void;
  signOut: () => void;

  /** demo orders (newest first) followed by TINO's baseline orders — only when signed in */
  orders: Order[];
  addOrder: (o: Order) => void;
  findOrder: (n: string) => Order | undefined;
  devices: Device[];
  registerDevice: (d: { serial: string; name: string; image: string; purchasedAt: string; orderNumber?: string }) => Device;
  benefitUses: BenefitUse[];
  redeemBenefit: (u: Omit<BenefitUse, "demo">) => void;

  hydrated: boolean;
};

const StoreContext = createContext<Store | null>(null);

const SESSION_KEY = "ruba.demo.session.v2";
const LEGACY_KEYS = ["ruba.market", "ruba.cart.v1"];

function readSession(): Session {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? { ...emptySession, ...(JSON.parse(raw) as Session) } : emptySession;
  } catch {
    return emptySession;
  }
}
function writeSession(s: Session) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable — state stays in memory */
  }
}

const same = (l: CartLine, market: MarketCode, slug: string, option?: string) =>
  l.market === market && l.slug === slug && (l.option ?? "") === (option ?? "");

export function StoreProvider({ children }: { children: ReactNode }) {
  // Market is deliberately NOT persisted: a reload always starts in the US market.
  const [marketCode, setMarketCode] = useState<MarketCode>(defaultMarket);
  const [checkoutLocked, setCheckoutLocked] = useState(false);
  const [session, setSession] = useState<Session>(emptySession);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Previous builds remembered the market in localStorage — remove so nothing restores it.
    try {
      LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
    setSession(readSession());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeSession(session);
  }, [session, hydrated]);

  const setMarket = useCallback(
    (code: MarketCode) => {
      if (checkoutLocked || !markets[code]?.enabled) return false;
      setMarketCode(code);
      return true;
    },
    [checkoutLocked],
  );

  const add = useCallback(
    (slug: string, qty = 1, option?: string) =>
      setSession((s) => {
        const hit = s.cart.find((l) => same(l, marketCode, slug, option));
        const cart = hit
          ? s.cart.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l))
          : [...s.cart, { market: marketCode, slug, qty: Math.min(qty, 10), option }];
        return { ...s, cart };
      }),
    [marketCode],
  );

  const setQty = useCallback(
    (slug: string, qty: number, option?: string) =>
      setSession((s) => ({
        ...s,
        cart: s.cart.map((l) => (same(l, marketCode, slug, option) ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)),
      })),
    [marketCode],
  );

  const remove = useCallback(
    (slug: string, option?: string) => setSession((s) => ({ ...s, cart: s.cart.filter((l) => !same(l, marketCode, slug, option)) })),
    [marketCode],
  );

  const clear = useCallback(
    () => setSession((s) => ({ ...s, cart: s.cart.filter((l) => l.market !== marketCode), promoCode: null })),
    [marketCode],
  );

  const setPromoCode = useCallback((code: string | null) => setSession((s) => ({ ...s, promoCode: code })), []);

  /**
   * Demo sign-in (guideline §10): any well-formed e-mail opens TINO's Passport.
   * Restores TINO's baseline and drops anything left from a previous demo run.
   * The guest cart built in this run is kept so "sign in at checkout" doesn't empty the bag.
   */
  const signIn = useCallback(
    (email: string) =>
      setSession((s) => ({
        ...emptySession,
        signedIn: true,
        email: email.trim().toLowerCase(),
        cart: s.cart,
        promoCode: s.promoCode,
      })),
    [],
  );

  /** Sign-out (guideline §12): clear cart, demo orders, promo, used benefits, devices; end session. */
  const signOut = useCallback(() => {
    setSession(emptySession);
  }, []);

  const addOrder = useCallback(
    (o: Order) =>
      setSession((s) => ({
        ...s,
        orders: [o, ...s.orders],
        // purchased lines leave the cart of the market they were bought in
        cart: s.cart.filter((l) => l.market !== o.market),
        promoCode: null,
      })),
    [],
  );

  const registerDevice = useCallback(
    (d: { serial: string; name: string; image: string; purchasedAt: string; orderNumber?: string }) => {
      const dev: Device = {
        ...d,
        warrantyUntil: warrantyEnd(d.purchasedAt),
        routine: [{ label: "Daily Care", done: 0, goal: 15 }],
        demo: true,
      };
      setSession((s) => ({ ...s, devices: [dev, ...s.devices.filter((x) => x.serial !== dev.serial)] }));
      return dev;
    },
    [],
  );

  const redeemBenefit = useCallback(
    (u: Omit<BenefitUse, "demo">) => setSession((s) => ({ ...s, benefitUses: [{ ...u, demo: true }, ...s.benefitUses] })),
    [],
  );

  const value = useMemo<Store>(() => {
    // Only lines of the active market are shown/charged — prices never mix currencies.
    const lines = session.cart
      .filter((l) => l.market === marketCode)
      .map((l) => ({ ...l, product: findProduct(l.market, l.slug) }))
      .filter((l): l is CartLine & { product: Product } => Boolean(l.product));
    const orders = session.signedIn ? [...session.orders, ...baseOrders] : [];
    const devices = session.signedIn ? [...session.devices, ...baseDevices] : [];
    const benefitUses = session.signedIn ? [...session.benefitUses, ...baseBenefitUses] : [];
    return {
      market: markets[marketCode],
      setMarket,
      checkoutLocked,
      setCheckoutLocked,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      add,
      setQty,
      remove,
      clear,
      promoCode: session.promoCode,
      setPromoCode,
      cartOpen,
      setCartOpen,
      signedIn: session.signedIn,
      email: session.email,
      signIn,
      signOut,
      orders,
      addOrder,
      findOrder: (n: string) => [...session.orders, ...orders].find((o) => o.number === n),
      devices,
      registerDevice,
      benefitUses,
      redeemBenefit,
      hydrated,
    };
  }, [session, marketCode, setMarket, checkoutLocked, add, setQty, remove, clear, setPromoCode, cartOpen, signIn, signOut, addOrder, registerDevice, redeemBenefit, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

export const demoProfile = tino;
export type { Promotion };
