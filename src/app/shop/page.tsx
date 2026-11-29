import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopListing } from "./ShopListing";

export const metadata: Metadata = {
  title: "Shop",
  description: "RUBA beauty device kits and refill patches — Starter, Routine, Custom, Gift and Refill kits.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <Suspense>
      <ShopListing />
    </Suspense>
  );
}
