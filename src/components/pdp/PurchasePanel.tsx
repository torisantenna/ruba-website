"use client";

import { shopCopy } from "@/content/shop";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/config/markets";
import type { Product } from "@/data/products";
import { useStore } from "@/lib/store";
import { toast } from "@/components/ui/Toaster";
import { useT } from "@/i18n";

/**
 * Purchase panel — Figma 3872:45111…45136 (x 792, w 538).
 * Name DM Sans SemiBold 32 #4f2a17; one-liner Medium 20 #6c534a; rules at 320 / 541;
 * quantity box 538 × 84 r14 #e9d4c9 with 120 × 38 stepper (#fffdf9, r6);
 * Add to Cart 256 × 62 outline #897261 r16; Buy Now 257 × 63 gradient #c5a58f → #8c6047 r16.
 */
export function PurchasePanel({ product }: { product: Product }) {
  const { market, add } = useStore();
  const { t, f, L } = useT();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const price = (n: number) => formatPrice(n, market).replace(/^\$/, market.currency === "USD" ? "US$" : "$");

  const included =
    product.unitLabel.includes("device") || product.unitLabel.includes("台")
      ? f("1 RUBA device · {n} patches", { n: product.totalPatches })
      : t(product.unitLabel);

  return (
    <div className="text-button-dark">
      <h1 className="text-[28px] font-semibold leading-tight text-heading md:text-[32px]">{product.name}</h1>
      <p className="mt-[5px] text-[18px] font-medium text-[#6c534a] md:text-[20px]">
        {product.summary ? t(product.summary) : f("Start your routine with the RUBA device and {n} patches.", { n: product.totalPatches })}
      </p>

      <hr className="mt-4 border-[#c9b6aa]" />
      <dl className="mt-4 space-y-2 text-[18px] md:text-[20px]">
        <div className="flex gap-2">
          <dt className="font-medium">{t("Price")}</dt>
          <dd className="font-semibold">
            {price(product.price)}
            {product.billing === "monthly" && L(shopCopy(market)).perMonth}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-4">
          <dt>{t("What’s Included")}</dt>
          <dd className="font-medium">{included}</dd>
        </div>
      </dl>

      <div className="mt-[37px] flex h-[84px] items-center justify-between rounded-[14px] bg-[#e9d4c9] px-5">
        <span id="qty-label" className="text-[18px] font-semibold text-[#493329] md:text-[20px]">
          {t("Kit quantity")}
        </span>
        <div role="group" aria-labelledby="qty-label" className="flex h-11 w-[140px] items-center overflow-hidden lg:h-[38px] lg:w-[120px] rounded-[6px] bg-[#fffdf9] text-[#493329]">
          <button
            type="button"
            aria-label={t("Decrease quantity")}
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-full w-11 text-[17px] font-medium disabled:opacity-40 lg:w-[38px]"
          >
            −
          </button>
          <span aria-live="polite" className="w-[43px] border-x border-[#ddcfc6] text-center text-[20px] font-semibold leading-[20px]">
            {qty}
          </span>
          <button
            type="button"
            aria-label={t("Increase quantity")}
            disabled={qty >= 10}
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            className="h-full flex-1 text-[17px] font-medium disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <hr className="mt-6 border-[#c9b6aa]" />
      <div className="mt-6 flex items-baseline justify-between">
        <span className="text-[18px] font-semibold text-[#493329] md:text-[20px]">{t("Subtotal")}</span>
        <span className="text-[22px] font-semibold text-[#6c534a] md:text-[24px]">{price(product.price * qty)}</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-[25px]">
        <button
          type="button"
          onClick={() => {
            add(product.slug, qty);
            toast(f("{name} × {qty} added to cart", { name: product.name, qty }), { href: "/cart", cta: t("View cart") });
          }}
          className="h-[62px] rounded-[16px] border border-[#897261] text-[18px] font-semibold text-[#897261] transition-colors hover:bg-[#897261] hover:text-white md:text-[20px]"
        >
          {t("Add to Cart")}
        </button>
        <button
          type="button"
          onClick={() => {
            add(product.slug, qty);
            router.push("/checkout");
          }}
          className="h-[63px] rounded-[16px] bg-[linear-gradient(180deg,#c5a58f_0%,#8c6047_100%)] text-[18px] font-semibold text-white transition-[filter] hover:brightness-110 md:text-[20px]"
        >
          {t("Buy Now")}
        </button>
      </div>
    </div>
  );
}
