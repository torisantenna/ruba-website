"use client";

/**
 * Global client state — guideline §06, §10–§12, §19.
 *
 *  • Market (country / language / currency): in-memory only. Every fresh load — refresh,
 *    re-opened link, new tab or window — starts on United States · English · USD. Internal
 *    navigation (Next.js <Link>, back/forward) keeps the selection because the app never reloads.
 *  • Universal demo sign-in: any well-formed test e-mail opens its own demo Passport. Each user's
 *    profile, cart, wishlist, orders, devices and used benefits live in localStorage under a hashed
 *    user id, so users never see each other's data and a returning e-mail gets its data back.
 *    marineridge@gmail.com is the reference account TINO (baseline history in src/data/demo.ts).
 *  • Who is signed in (+ the guest's own cart/orders) lives in sessionStorage: a refresh keeps the
 *    tester signed in; a new tab/window starts signed out.
 *  • No password is ever passed to, stored in or logged by this store.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultMarket, markets, type Market, type MarketCode } from "@/config/markets";
import { findProduct, type Product } from "@/data/products";
import {
  DEMO_REFERENCE_EMAIL,
  baseBenefitUses,
  baseDevices,
  baseOrders,
  tino,
  warrantyEnd,
  type Address,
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

/**
 * Demo profile shown in RUBA Passport. Built from the e-mail the tester typed — never from a password.
 * Only the reference account (TINO) carries a portrait, phone and saved address.
 */
export type Profile = {
  id: string;
  name: string;
  email: string;
  memberId: string;
  /** market the demo account was first opened in (account country ≠ current shopping market) */
  region: MarketCode;
  memberSince: string;
  validThru: string;
  portrait?: string;
  phone?: string;
  address?: Address;
  /** true for the reference account marineridge@gmail.com (TINO baseline data) */
  reference: boolean;
};

/** Everything that belongs to one demo user (localStorage, keyed by user id). */
type UserData = {
  profile: Omit<Profile, "portrait" | "phone" | "address" | "reference">;
  cart: CartLine[];
  promoCode: string | null;
  wishlist: string[];
  orders: Order[];
  devices: Device[];
  benefitUses: BenefitUse[];
};

/** This browser tab (sessionStorage): who is signed in + the guest's own cart / orders. */
type Session = {
  userId: string | null;
  cart: CartLine[];
  promoCode: string | null;
  wishlist: string[];
  orders: Order[];
};

const emptySession: Session = { userId: null, cart: [], promoCode: null, wishlist: [], orders: [] };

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

  wishlist: string[];
  toggleWishlist: (slug: string) => boolean;

  signedIn: boolean;
  email: string | null;
  profile: Profile | null;
  /** Demo sign-in: opens (or creates) the Passport that belongs to this e-mail. The password is never passed in. */
  signIn: (email: string) => void;
  signOut: () => void;

  /** the signed-in user's orders (newest first; TINO also gets the baseline history) */
  orders: Order[];
  addOrder: (o: Order) => void;
  findOrder: (n: string) => Order | undefined;
  /** every order number used in this browser (all demo users + guest) — numbers only, so new ones never collide */
  orderNumbersInUse: string[];
  devices: Device[];
  registerDevice: (d: { serial: string; name: string; image: string; purchasedAt: string; orderNumber?: string }) => Device;
  benefitUses: BenefitUse[];
  redeemBenefit: (u: Omit<BenefitUse, "demo">) => void;

  hydrated: boolean;
};

const StoreContext = createContext<Store | null>(null);

const SESSION_KEY = "ruba.demo.session.v3";
const USERS_KEY = "ruba.demo.users.v1";
const LEGACY_KEYS = ["ruba.market", "ruba.cart.v1"];
const LEGACY_SESSION_KEYS = ["ruba.demo.session.v2"];

function read<T>(storage: () => Storage, key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    return raw ? ({ ...fallback, ...(JSON.parse(raw) as T) } as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(storage: () => Storage, key: string, value: unknown) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — state stays in memory */
  }
}
const ss = () => window.sessionStorage;
const ls = () => window.localStorage;

const same = (l: CartLine, market: MarketCode, slug: string, option?: string) =>
  l.market === market && l.slug === slug && (l.option ?? "") === (option ?? "");

/** Stable, non-reversible id for an e-mail (FNV-1a). Keeps users apart without a server. */
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export const normalizeEmail = (e: string) => e.trim().toLowerCase();
const isReference = (email: string) => normalizeEmail(email) === DEMO_REFERENCE_EMAIL;
export const userIdFor = (email: string) => (isReference(email) ? "tino" : `u_${hash(normalizeEmail(email))}`);

/** "alex.kim+test@ruba.example" → "Alex Kim" (letters only; digits and tags dropped). */
export function nameFromEmail(email: string) {
  const local = normalizeEmail(email).split("@")[0].split("+")[0];
  const words = local
    .split(/[._\-\s]+/)
    .map((w) => w.replace(/[^a-zÀ-ɏ]/gi, ""))
    .filter(Boolean)
    .slice(0, 3);
  if (!words.length) return "RUBA Member";
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

const isoDay = (d = new Date()) => d.toISOString().slice(0, 10);
const plusYear = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setFullYear(d.getFullYear() + 1);
  return isoDay(d);
};

function newUser(email: string, region: MarketCode): UserData {
  const id = userIdFor(email);
  const since = isoDay();
  const profile: UserData["profile"] = isReference(email)
    ? { id, name: tino.name, email: tino.email, memberId: tino.memberId, region: tino.region, memberSince: tino.memberSince, validThru: tino.validThru }
    : {
        id,
        name: nameFromEmail(email),
        email: normalizeEmail(email),
        memberId: `RUBA${parseInt(hash(`member:${normalizeEmail(email)}`), 16).toString().padStart(10, "0").slice(-8)}`,
        region,
        memberSince: since,
        validThru: plusYear(since),
      };
  return { profile, cart: [], promoCode: null, wishlist: [], orders: [], devices: [], benefitUses: [] };
}

/** Merge the guest's bag into the user's bag (same product + option → quantities add up, max 10). */
function mergeCart(into: CartLine[], from: CartLine[]) {
  const out = into.map((l) => ({ ...l }));
  for (const g of from) {
    const hit = out.find((l) => same(l, g.market, g.slug, g.option));
    if (hit) hit.qty = Math.min(hit.qty + g.qty, 10);
    else out.push({ ...g });
  }
  return out;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  // Market is deliberately NOT persisted: a reload always starts in the US market.
  const [marketCode, setMarketCode] = useState<MarketCode>(defaultMarket);
  const [checkoutLocked, setCheckoutLocked] = useState(false);
  const [session, setSession] = useState<Session>(emptySession);
  const [users, setUsers] = useState<Record<string, UserData>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
      LEGACY_SESSION_KEYS.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      /* ignore */
    }
    const u = read<Record<string, UserData>>(ls, USERS_KEY, {});
    const s = read<Session>(ss, SESSION_KEY, emptySession);
    setUsers(u);
    setSession(s.userId && !u[s.userId] ? { ...s, userId: null } : s);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) write(ss, SESSION_KEY, session);
  }, [session, hydrated]);
  useEffect(() => {
    if (hydrated) write(ls, USERS_KEY, users);
  }, [users, hydrated]);

  const uid = session.userId;
  const user = uid ? users[uid] : undefined;

  /** Update the signed-in user's data, or the guest's tab data when signed out. */
  const mutate = useCallback(
    (fn: (d: { cart: CartLine[]; promoCode: string | null; wishlist: string[] }) => Partial<{ cart: CartLine[]; promoCode: string | null; wishlist: string[] }>) => {
      if (uid) setUsers((all) => (all[uid] ? { ...all, [uid]: { ...all[uid], ...fn(all[uid]) } } : all));
      else setSession((s) => ({ ...s, ...fn(s) }));
    },
    [uid],
  );
  const mutateUser = useCallback(
    (fn: (d: UserData) => Partial<UserData>) => {
      if (uid) setUsers((all) => (all[uid] ? { ...all, [uid]: { ...all[uid], ...fn(all[uid]) } } : all));
    },
    [uid],
  );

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
      mutate((d) => {
        const hit = d.cart.find((l) => same(l, marketCode, slug, option));
        const cart = hit
          ? d.cart.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l))
          : [...d.cart, { market: marketCode, slug, qty: Math.min(qty, 10), option }];
        return { cart };
      }),
    [marketCode, mutate],
  );

  const setQty = useCallback(
    (slug: string, qty: number, option?: string) =>
      mutate((d) => ({ cart: d.cart.map((l) => (same(l, marketCode, slug, option) ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)) })),
    [marketCode, mutate],
  );

  const remove = useCallback(
    (slug: string, option?: string) => mutate((d) => ({ cart: d.cart.filter((l) => !same(l, marketCode, slug, option)) })),
    [marketCode, mutate],
  );

  const clear = useCallback(
    () => mutate((d) => ({ cart: d.cart.filter((l) => l.market !== marketCode), promoCode: null })),
    [marketCode, mutate],
  );

  const setPromoCode = useCallback((code: string | null) => mutate(() => ({ promoCode: code })), [mutate]);

  const wishlistKey = useCallback((slug: string) => `${marketCode}:${slug}`, [marketCode]);
  const toggleWishlist = useCallback(
    (slug: string) => {
      const key = wishlistKey(slug);
      const current = (user ? user.wishlist : session.wishlist) ?? [];
      const on = !current.includes(key);
      mutate((d) => {
        const list = d.wishlist ?? [];
        return { wishlist: on ? [...list.filter((k) => k !== key), key] : list.filter((k) => k !== key) };
      });
      return on;
    },
    [wishlistKey, user, session.wishlist, mutate],
  );

  /**
   * Universal demo sign-in: any well-formed e-mail opens its own Passport (created on first use).
   * marineridge@gmail.com opens the reference account TINO with its baseline history.
   * The guest bag built in this tab moves into the user's bag so "sign in at checkout" keeps it.
   * Passwords are never passed to the store, stored or logged.
   */
  const signIn = useCallback(
    (email: string) => {
      const id = userIdFor(email);
      setUsers((all) => {
        const existing = all[id] ?? newUser(email, marketCode);
        return {
          ...all,
          [id]: {
            ...existing,
            wishlist: [...new Set([...(existing.wishlist ?? []), ...session.wishlist])],
            cart: mergeCart(existing.cart, session.cart),
            promoCode: existing.promoCode ?? session.promoCode,
          },
        };
      });
      setSession((s) => ({ ...s, userId: id, cart: [], promoCode: null, wishlist: [] }));
    },
    [marketCode, session.cart, session.promoCode, session.wishlist],
  );

  /** Sign-out: ends the session. The user's own bag, wishlist and orders stay with that account for the next sign-in. */
  const signOut = useCallback(() => setSession(emptySession), []);

  const addOrder = useCallback(
    (o: Order) => {
      // purchased lines leave the bag of the market they were bought in
      const after = (cart: CartLine[]) => cart.filter((l) => l.market !== o.market);
      if (uid) setUsers((all) => (all[uid] ? { ...all, [uid]: { ...all[uid], orders: [o, ...all[uid].orders], cart: after(all[uid].cart), promoCode: null } } : all));
      else setSession((s) => ({ ...s, orders: [o, ...s.orders], cart: after(s.cart), promoCode: null }));
    },
    [uid],
  );

  const registerDevice = useCallback(
    (d: { serial: string; name: string; image: string; purchasedAt: string; orderNumber?: string }) => {
      const dev: Device = {
        ...d,
        warrantyUntil: warrantyEnd(d.purchasedAt),
        routine: [{ label: "Daily Care", done: 0, goal: 15 }],
        demo: true,
      };
      mutateUser((u) => ({ devices: [dev, ...u.devices.filter((x) => x.serial !== dev.serial)] }));
      return dev;
    },
    [mutateUser],
  );

  const redeemBenefit = useCallback(
    (u: Omit<BenefitUse, "demo">) => mutateUser((d) => ({ benefitUses: [{ ...u, demo: true }, ...d.benefitUses] })),
    [mutateUser],
  );

  const value = useMemo<Store>(() => {
    const ref = Boolean(user?.profile.id === "tino");
    const cart = user ? user.cart : session.cart;
    // Only lines of the active market are shown/charged — prices never mix currencies.
    const lines = cart
      .filter((l) => l.market === marketCode)
      .map((l) => ({ ...l, product: findProduct(l.market, l.slug) }))
      .filter((l): l is CartLine & { product: Product } => Boolean(l.product));
    // Demo Mode: every signed-in member gets the shared Figma demo template (devices, orders, benefit
    // uses) plus only their own additions; nothing a user adds is visible to another account.
    const orders = user ? [...user.orders, ...baseOrders] : [];
    const devices = user ? [...user.devices, ...baseDevices] : [];
    const benefitUses = user ? [...user.benefitUses, ...baseBenefitUses] : [];
    const profile: Profile | null = user
      ? { ...user.profile, reference: ref, ...(ref ? { portrait: tino.portrait, phone: tino.phone, address: tino.address } : {}) }
      : null;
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
      promoCode: user ? user.promoCode : session.promoCode,
      setPromoCode,
      cartOpen,
      setCartOpen,
      wishlist: (user ? user.wishlist : session.wishlist) ?? [],
      toggleWishlist,
      signedIn: Boolean(user),
      email: user?.profile.email ?? null,
      profile,
      signIn,
      signOut,
      orders,
      addOrder,
      // signed-in: only this user's orders · guest: only orders placed as a guest in this tab
      findOrder: (n: string) => (user ? orders : session.orders).find((o) => o.number === n),
      orderNumbersInUse: [
        ...baseOrders.map((o) => o.number),
        ...session.orders.map((o) => o.number),
        ...Object.values(users).flatMap((u) => u.orders.map((o) => o.number)),
      ],
      devices,
      registerDevice,
      benefitUses,
      redeemBenefit,
      hydrated,
    };
  }, [user, users, session, marketCode, setMarket, checkoutLocked, add, setQty, remove, clear, setPromoCode, cartOpen, toggleWishlist, signIn, signOut, addOrder, registerDevice, redeemBenefit, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

export const demoProfile = tino;
export type { Promotion };
