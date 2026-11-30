import type { Metadata } from "next";
import { ShippingReturnsView } from "./ShippingReturnsView";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "RUBA shipping areas, delivery times by country, and how to request a return or refund.",
  alternates: { canonical: "/support/shipping-returns" },
};

/** Shipping & Returns — Figma 3872:49747. */

export default function ShippingReturnsPage() {
  return <ShippingReturnsView />;
}
