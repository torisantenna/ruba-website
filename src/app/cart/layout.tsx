import type { Metadata } from "next";

/** Static tab title for the client-rendered Cart page (localised at runtime by LocaleSync). */
export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
