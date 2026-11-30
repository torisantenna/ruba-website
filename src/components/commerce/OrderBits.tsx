"use client";

import { formatMoney, type Market } from "@/config/markets";
import { commerceCopy } from "@/content/commerce";
import type { Address } from "@/data/demo";
import { taxRule } from "@/lib/checkout";
import { useStore } from "@/lib/store";

const marketOf = { USD: "us", TWD: "tw", SGD: "sg" } as const;

/** Address in the destination country's order (TW: postal → city → district → street, family name first). */
export function AddressLines({ a, label }: { a: Address; label: string }) {
  if (a.country === "tw")
    return (
      <>
        {a.lastName}
        {a.firstName}
        <br />
        {a.postal} {a.city}
        {a.region}
        {a.street} {a.apt}
        <br />
        {label}
      </>
    );
  return (
    <>
      {a.firstName} {a.lastName}
      <br />
      {a.street}
      {a.apt ? `, ${a.apt}` : ""}
      <br />
      {a.country === "us" ? `${a.city}, ${a.region} ${a.postal}` : `Singapore ${a.postal}`} · {label}
    </>
  );
}

/** Order money summary — always in the order's own currency (frozen at purchase, guideline §08). */
export function Totals({
  totals,
  promo,
  currency,
  shippingLabel,
  taxLabel,
}: {
  totals: { subtotal: number; memberDiscount: number; promoDiscount: number; shipping: number; tax: number; taxIncluded?: number; total: number };
  promo?: string;
  currency: Market["currency"];
  shippingLabel?: string;
  taxLabel?: string;
}) {
  const { market } = useStore();
  const c = commerceCopy(market);
  const t = c.checkout;
  const price = (n: number) => formatMoney(n, currency);
  const rule = taxRule[marketOf[currency]].rule;
  const tax =
    taxLabel && rule !== "gst"
      ? taxLabel
      : rule === "ddp"
        ? c.tax.ddp
        : rule === "included"
          ? c.tax.included(price(totals.taxIncluded ?? 0))
          : `${c.tax.gst} ${price(totals.tax)}`;
  return (
    <>
      <dl className="mt-4 space-y-2 text-[14px] text-text-2">
        <div className="flex justify-between gap-4">
          <dt>{t.subtotal}</dt>
          <dd>{price(totals.subtotal)}</dd>
        </div>
        {totals.memberDiscount > 0 && (
          <div className="flex justify-between gap-4 text-[#3f5a3a]">
            <dt>{c.cart.member}</dt>
            <dd>−{price(totals.memberDiscount)}</dd>
          </div>
        )}
        {totals.promoDiscount > 0 && (
          <div className="flex justify-between gap-4 text-[#3f5a3a]">
            <dt>{c.cart.discount(promo ?? "")}</dt>
            <dd>−{price(totals.promoDiscount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>
            {t.shipping}
            {shippingLabel && <span className="block text-[12px] text-muted">{shippingLabel}</span>}
          </dt>
          <dd>{totals.shipping === 0 ? t.free : price(totals.shipping)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>{t.tax}</dt>
          <dd className="text-right">{tax}</dd>
        </div>
      </dl>
      <div className="mt-4 flex justify-between border-t border-[#e3d2c7] pt-4 text-[18px] font-semibold text-heading">
        <span>{t.total}</span>
        <span>{price(totals.total)}</span>
      </div>
    </>
  );
}
