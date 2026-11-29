"use client";

/**
 * Client state for market selection and the cart.
 * Persisted in localStorage (wrapped in try/catch — storage can be unavailable).
 * There is no commerce backend: see src/lib/checkout.ts for the integration boundary.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultMarket, markets, type Market, type MarketCode } from "@/config/markets";
import { findProduct, type Product } from "@/data/products";

export type CartLine = {
  market: MarketCode;
  slug: string;
  qty: number;
  /** Custom Kit: the concern-specific patch chosen in "Personalize Your Care" */
  option?: string;
};

type Store = {
  market: Market;
  setMarket: (code: MarketCode) => void;
  lines: (CartLine & { product: Product })[];
  count: number;
  subtotal: number;
  add: (slug: string, qty?: number, option?: string) => void;
  setQty: (slug: string, qty: number, option?: string) => void;
  remove: (slug: string, option?: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  hydrated: boolean;
};

const StoreContext = createContext<Store | null>(null);

const MARKET_KEY = "ruba.market";
const CART_KEY = "ruba.cart.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — state stays in memory */
  }
}

const same = (l: CartLine, market: MarketCode, slug: string, option?: string) =>
  l.market === market && l.slug === slug && (l.option ?? "") === (option ?? "");

export function StoreProvider({ children }: { children: ReactNode }) {
  const [marketCode, setMarketCode] = useState<MarketCode>(defaultMarket);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const m = read<MarketCode>(MARKET_KEY, defaultMarket);
    setMarketCode(markets[m]?.enabled ? m : defaultMarket);
    setCart(read<CartLine[]>(CART_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) write(CART_KEY, cart);
  }, [cart, hydrated]);

  const setMarket = useCallback((code: MarketCode) => {
    setMarketCode(code);
    write(MARKET_KEY, code);
  }, []);

  const add = useCallback(
    (slug: string, qty = 1, option?: string) => {
      setCart((prev) => {
        const hit = prev.find((l) => same(l, marketCode, slug, option));
        if (hit) return prev.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l));
        return [...prev, { market: marketCode, slug, qty, option }];
      });
    },
    [marketCode],
  );

  const setQty = useCallback(
    (slug: string, qty: number, option?: string) =>
      setCart((prev) =>
        prev.map((l) => (same(l, marketCode, slug, option) ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)),
      ),
    [marketCode],
  );

  const remove = useCallback(
    (slug: string, option?: string) => setCart((prev) => prev.filter((l) => !same(l, marketCode, slug, option))),
    [marketCode],
  );

  const clear = useCallback(() => setCart((prev) => prev.filter((l) => l.market !== marketCode)), [marketCode]);

  const value = useMemo<Store>(() => {
    // Only lines of the active market are shown/charged — prices never mix currencies.
    const lines = cart
      .filter((l) => l.market === marketCode)
      .map((l) => ({ ...l, product: findProduct(l.market, l.slug) }))
      .filter((l): l is CartLine & { product: Product } => Boolean(l.product));
    return {
      market: markets[marketCode],
      setMarket,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      setCartOpen,
      hydrated,
    };
  }, [cart, marketCode, setMarket, add, setQty, remove, clear, cartOpen, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
