import type { Metadata } from "next";

/** Static tab title for the client-rendered Checkout page (localised at runtime by LocaleSync). */
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
