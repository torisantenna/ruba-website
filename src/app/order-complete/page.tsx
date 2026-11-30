import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderComplete } from "@/components/commerce/OrderViews";

export const metadata: Metadata = { title: "Order Complete", robots: { index: false } };

export default function OrderCompletePage() {
  return (
    <Suspense>
      <OrderComplete />
    </Suspense>
  );
}
