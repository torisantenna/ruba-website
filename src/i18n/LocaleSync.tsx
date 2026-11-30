"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { findProduct } from "@/data/products";
import { useT } from "@/i18n";

/** Browser-tab names per route ("Cart | RUBA"), in US English — translated per market below. */
const ROUTE_TITLES: [prefix: string, title: string][] = [
  ["/shop", "Shop"],
  ["/technology", "Technology"],
  ["/about", "About RUBA"],
  ["/news", "News"],
  ["/support/notice", "Notice"],
  ["/support/how-to-use", "How to Use"],
  ["/support/warranty", "Warranty & Service"],
  ["/support/shipping-returns", "Shipping & Returns"],
  ["/support/faq", "FAQ & Q&A"],
  ["/cart", "Cart"],
  ["/checkout", "Checkout"],
  ["/order-complete", "Order Complete"],
  ["/order-details", "Order Details"],
];

const PASSPORT_TITLES: Record<string, string> = {
  membership: "My Membership",
  devices: "My Devices",
  orders: "My Orders",
  benefits: "Member Benefits",
};

/**
 * Keeps <html lang> and the document title in step with the selected market and page.
 * The static export ships US English titles; this updates them on the client when the market
 * or route changes (the market always starts as US on load, so first paint already matches).
 */
export function LocaleSync() {
  const pathname = usePathname();
  const { market, signedIn, hydrated } = useStore();
  const { t } = useT();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const read = () => setHash(window.location.hash.replace("#", ""));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.lang = market.locale;
  }, [market.locale]);

  useEffect(() => {
    if (!hydrated) return;
    const path = pathname.replace(/\/$/, "") || "/";
    let title: string | null = null;
    if (path === "/") {
      const home = t("RUBA Official Global Store — Hands-free microcurrent skincare");
      document.title = home;
      const timer = window.setTimeout(() => (document.title = home), 120);
      return () => clearTimeout(timer);
    }
    if (path.startsWith("/account")) {
      title = signedIn ? (PASSPORT_TITLES[hash] ?? "RUBA Passport") : "Sign In";
    } else if (path.startsWith("/shop/")) {
      const slug = path.split("/")[2];
      title = findProduct(market.code, slug)?.name ?? "Shop";
    } else {
      title = ROUTE_TITLES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? null;
    }
    if (!title) return;
    const next = `${t(title)} | RUBA`;
    // Next.js applies the route's static <title> during client navigation; re-assert ours after it.
    document.title = next;
    const timers = [0, 120, 400].map((ms) => window.setTimeout(() => (document.title = next), ms));
    return () => timers.forEach(clearTimeout);
  }, [pathname, hash, market.code, signedIn, hydrated, t]);

  return null;
}
