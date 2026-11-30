import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetails } from "@/components/commerce/OrderViews";

export const metadata: Metadata = { title: "Order Details", robots: { index: false } };

export default function OrderDetailsPage() {
  return (
    <Suspense>
      <OrderDetails />
    </Suspense>
  );
}
