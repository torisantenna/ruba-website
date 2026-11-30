"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useState } from "react";
import { formatPrice, markets, type MarketCode } from "@/config/markets";
import { useStore } from "@/lib/store";
import { discountFor, validatePromo, type Promotion } from "@/lib/checkout";
import { site } from "@/config/site";
import { Steps } from "@/components/ui/Steps";

/**
 * Cart — Figma "04 Cart" (3872:46843) with states Promo Applied (46986), Promo Error (47141), Empty (47285).
 */
export default function CartPage() {
  const { lines, subtotal, count, setQty, remove, market, setMarket, hydrated } = useStore();
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<Promotion | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const price = (n: number) => formatPrice(n, market);
  const discount = discountFor(promo, subtotal);

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]">
      <Steps current="Cart" />
      <div className="mt-6 flex items-baseline gap-4">
        <h1 className="font-display text-[44px] font-medium text-heading md:text-[56px]">Your cart</h1>
        {hydrated && count > 0 && <span className="text-[16px] text-text-2">{count} items</span>}
      </div>

      {!hydrated ? (
        <div className="h-64" aria-busy="true" />
      ) : lines.length === 0 ? (
        <div className="mt-10 rounded-[20px] bg-cream p-10 text-center md:p-16">
          <p className="text-[22px] font-medium text-heading">Your cart is empty</p>
          <p className="mt-2 text-text-2">Find the kit that fits your routine.</p>
          <Link href="/shop" className="pill mt-8 bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
            Shop RUBA
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-[50px]">
          <div>
            <div className="flex justify-between border-b border-[#e3d2c7] pb-3 text-[14px] text-text-2">
              <span>Product</span>
              <span>Item subtotal</span>
            </div>
            <ul>
              {lines.map((l) => (
                <li key={l.slug + (l.option ?? "")} className="flex gap-5 border-b border-[#e3d2c7] py-6">
                  <Image src={l.product.image} alt="" width={120} height={114} className="size-[96px] rounded-[12px] object-cover md:size-[120px]" />
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex justify-between gap-4">
                      <Link href={`/shop/${l.slug}`} className="text-[20px] font-medium text-heading hover:underline md:text-[24px]">
                        {l.product.name}
                      </Link>
                      <span className="text-[20px] font-medium text-heading">{price(l.qty * l.product.price)}</span>
                    </div>
                    <p className="text-[14px] text-text-2">
                      {l.product.unitLabel}
                      {l.product.unitDetail ? ` · ${l.product.unitDetail}` : ""}
                    </p>
                    <p className="text-[14px] text-text-2">{price(l.product.price)} each</p>
                    <div className="mt-2 flex items-center gap-5">
                      <div className="flex h-10 items-center rounded-full border border-[#d6c4b8]" role="group" aria-label={`Quantity for ${l.product.name}`}>
                        <button type="button" className="h-full w-10 disabled:opacity-40" disabled={l.qty <= 1} onClick={() => setQty(l.slug, l.qty - 1, l.option)} aria-label="Decrease quantity">
                          −
                        </button>
                        <span className="w-8 text-center" aria-live="polite">
                          {l.qty}
                        </span>
                        <button type="button" className="h-full w-10 disabled:opacity-40" disabled={l.qty >= 10} onClick={() => setQty(l.slug, l.qty + 1, l.option)} aria-label="Increase quantity">
                          +
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(l.slug, l.option)} className="text-[15px] text-text-2 underline-offset-4 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/shop" className="mt-6 inline-block text-[15px] text-text-2 hover:text-heading">
              ← Continue shopping
            </Link>

            <form
              className="mt-8 rounded-[20px] bg-cream p-6"
              onSubmit={(ev) => {
                ev.preventDefault();
                const r = validatePromo(code, market.code);
                if (r.ok) {
                  setPromo(r.promo);
                  setPromoError(null);
                } else {
                  setPromo(null);
                  setPromoError(r.reason);
                }
              }}
            >
              <label htmlFor="promo" className="text-[14px] text-text-2">
                Promo code
              </label>
              {promo ? (
                <div className="mt-2 flex items-center justify-between rounded-[10px] bg-[#dfe3d6] px-4 py-3 text-[15px] text-[#3f5a3a]">
                  <span>{promo.code} applied</span>
                  <button type="button" onClick={() => setPromo(null)} className="text-text-2">
                    Remove code →
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-3">
                  <input
                    id="promo"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    aria-invalid={Boolean(promoError)}
                    aria-describedby={promoError ? "promo-error" : undefined}
                    className={`h-12 flex-1 rounded-[10px] border bg-white px-4 text-[15px] uppercase outline-none focus:border-heading ${
                      promoError ? "border-[#b4533c]" : "border-[#d6c4b8]"
                    }`}
                    placeholder="Enter code"
                  />
                  <button className="h-12 rounded-[10px] bg-button-dark px-6 text-[15px] font-semibold text-white">Apply</button>
                </div>
              )}
              {promoError && (
                <p id="promo-error" role="alert" className="mt-2 text-[13px] text-[#b4533c]">
                  {promoError}
                </p>
              )}
            </form>
          </div>

          <aside aria-label="Order summary" className="self-start rounded-[20px] bg-cream p-6 lg:sticky lg:top-[110px]">
            <h2 className="text-[22px] font-medium text-heading">Order summary</h2>
            <label htmlFor="ship-to" className="mt-5 block text-[14px] text-text-2">
              Ship to
            </label>
            <select
              id="ship-to"
              value={market.code}
              onChange={(e) => setMarket(e.target.value as MarketCode)}
              className="mt-2 h-12 w-full rounded-[10px] border border-[#d6c4b8] bg-white px-3 text-[15px]"
            >
              {Object.values(markets)
                .filter((m) => m.enabled)
                .map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.label} · {m.currency}
                  </option>
                ))}
            </select>
            <p className="mt-2 text-[12px] text-text-2">Changing destination shows that market’s catalogue, currency and totals.</p>
            <dl className="mt-6 space-y-3 border-t border-[#e3d2c7] pt-5 text-[15px] text-text-2">
              <Row k={`Subtotal (${count} items)`} v={price(subtotal)} />
              {promo && <Row k={`Discount · ${promo.code}`} v={`−${price(discount)}`} />}
              <Row k="Estimated shipping" v="Calculated at checkout" />
              <Row k="Estimated tax" v="Calculated at checkout" />
            </dl>
            <div className="mt-5 flex justify-between border-t border-[#e3d2c7] pt-5 text-[18px] font-semibold text-heading">
              <span>Estimated total</span>
              <span>{price(subtotal - discount)}</span>
            </div>
            <Link href="/checkout" className="pill mt-6 w-full bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}
      <ul className="mt-12 grid gap-4 text-[14px] text-text-2 md:grid-cols-3">
        <li className="rounded-[16px] border border-[#e3d2c7] p-5">
          <strong className="block text-heading">Secure checkout</strong>Encrypted payment via a certified provider (to be connected).
        </li>
        <li className="rounded-[16px] border border-[#e3d2c7] p-5">
          <strong className="block text-heading">International shipping</strong>Ships from Korea · Duties prepaid where applicable.
        </li>
        <li className="rounded-[16px] border border-[#e3d2c7] p-5">
          <strong className="block text-heading">Customer care</strong>
          {site.supportHours} · {site.supportEmail}
        </li>
      </ul>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}
