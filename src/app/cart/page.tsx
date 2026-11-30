"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useState } from "react";
import { formatPrice, marketOrder, markets, type MarketCode } from "@/config/markets";
import { useStore } from "@/lib/store";
import { computeTotals, promotions, shippingOptions, taxRule, validatePromo } from "@/lib/checkout";
import { commerceCopy } from "@/content/commerce";
import { site } from "@/config/site";
import { Steps } from "@/components/ui/Steps";
import { useT } from "@/i18n";
import { toast } from "@/components/ui/Toaster";

/**
 * Cart — Figma "04 Cart" (3872:46843) with states Promo Applied (46986), Promo Error (47141), Empty (47285).
 * Totals come from the shared demo commerce engine so Cart, Checkout and Order Complete always agree.
 */
export default function CartPage() {
  const { lines, count, setQty, remove, market, setMarket, hydrated, signedIn, promoCode, setPromoCode, benefitUses } = useStore();
  const c = commerceCopy(market);
  const { t: tr } = useT();
  const t = c.cart;
  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const price = (n: number) => formatPrice(n, market);
  const usedBenefits = benefitUses.filter((u) => u.demo).map((u) => u.id);
  const promo = promoCode ? promotions.find((p) => p.code === promoCode) ?? null : null;
  // a member-only code stays in the bag but only counts once signed in
  const activePromo = promo && (!promo.memberOnly || signedIn) ? promo : null;
  const totals = computeTotals(
    lines.map((l) => ({ qty: l.qty, unitPrice: l.product.price })),
    market,
    { promo: activePromo, member: signedIn, shipping: null },
  );
  const merchandise = totals.subtotal - totals.memberDiscount - totals.promoDiscount;
  const std = shippingOptions(market.code, merchandise, signedIn)[0];
  const rule = taxRule[market.code];
  const gstEstimate = rule.rule === "gst" ? computeTotals(lines.map((l) => ({ qty: l.qty, unitPrice: l.product.price })), market, { promo: activePromo, member: signedIn, shipping: "standard" }) : null;

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]" lang={market.contentLocale}>
      <Steps current="Cart" />
      <div className="mt-6 flex items-baseline gap-4">
        <h1 className="font-display text-[44px] font-medium text-heading md:text-[56px]">{t.title}</h1>
        {hydrated && count > 0 && <span className="text-[16px] text-text-2">{t.items(count)}</span>}
      </div>

      {!hydrated ? (
        <div className="h-64" aria-busy="true" />
      ) : lines.length === 0 ? (
        <div className="mt-10 rounded-[20px] bg-cream p-10 text-center md:p-16">
          <p className="text-[22px] font-medium text-heading">{t.emptyTitle}</p>
          <p className="mt-2 text-text-2">{t.emptyText}</p>
          <Link href="/shop" className="pill mt-8 bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
            {t.shop}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-[50px]">
          <div>
            <div className="flex justify-between border-b border-[#e3d2c7] pb-3 text-[14px] text-text-2">
              <span>{t.product}</span>
              <span>{t.itemSubtotal}</span>
            </div>
            <ul>
              {lines.map((l) => (
                <li key={l.slug + (l.option ?? "")} className="flex gap-5 border-b border-[#e3d2c7] py-6">
                  <Link href={`/shop/${l.slug}`} className="shrink-0 overflow-hidden rounded-[12px]">
                    <Image src={l.product.image} alt="" width={120} height={114} className="size-[96px] object-cover transition-transform duration-500 hover:scale-105 md:size-[120px]" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex justify-between gap-4">
                      <Link href={`/shop/${l.slug}`} className="text-[20px] font-medium text-heading hover:underline md:text-[24px]">
                        {l.product.name}
                      </Link>
                      <span className="text-[20px] font-medium text-heading">{price(l.qty * l.product.price)}</span>
                    </div>
                    <p className="text-[14px] text-text-2">
                      {l.product.unitLabel}
                      {l.product.unitDetail ? ` · ${l.product.unitDetail}` : ""}
                      {l.option ? ` · ${l.option}` : ""}
                    </p>
                    <p className="text-[14px] text-text-2">
                      {price(l.product.price)} {t.each}
                    </p>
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
                      <button
                        type="button"
                        onClick={() => {
                          remove(l.slug, l.option);
                          toast(`${l.product.name} — ${t.remove}`);
                        }}
                        className="text-[15px] text-text-2 underline-offset-4 hover:underline"
                      >
                        {t.remove}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/shop" className="mt-6 inline-block text-[15px] text-text-2 hover:text-heading">
              {t.continue}
            </Link>

            <form
              className="mt-8 rounded-[20px] bg-cream p-6"
              onSubmit={(ev) => {
                ev.preventDefault();
                const r = validatePromo(code, market.code, { signedIn, usedBenefits });
                if (r.ok) {
                  setPromoCode(r.promo.code);
                  setPromoError(null);
                  setCode("");
                } else {
                  setPromoError(t.promoErr[r.reason]);
                }
              }}
            >
              <label htmlFor="promo" className="text-[14px] text-text-2">
                {t.promo}
              </label>
              {promo ? (
                <div className="mt-2 flex items-center justify-between rounded-[10px] bg-[#dfe3d6] px-4 py-3 text-[15px] text-[#3f5a3a]">
                  <span>
                    {t.applied(promo.code)} · {promo.percentOff}%
                    {!activePromo && <span className="ml-2 text-[13px] text-[#8a3b28]">({t.promoErr.member})</span>}
                  </span>
                  <button type="button" onClick={() => setPromoCode(null)} className="text-text-2">
                    {t.removeCode}
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-3">
                  <input
                    id="promo"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setPromoError(null);
                    }}
                    aria-invalid={Boolean(promoError)}
                    aria-describedby={promoError ? "promo-error" : "promo-hint"}
                    className={`h-12 min-w-0 flex-1 rounded-[10px] border bg-white px-4 text-[15px] uppercase outline-none focus:border-heading ${
                      promoError ? "border-[#b4533c]" : "border-[#d6c4b8]"
                    }`}
                    placeholder={t.promoPh}
                  />
                  <button className="h-12 rounded-[10px] bg-button-dark px-6 text-[15px] font-semibold text-white">{t.apply}</button>
                </div>
              )}
              {promoError ? (
                <p id="promo-error" role="alert" className="mt-2 text-[13px] text-[#b4533c]">
                  {promoError}
                </p>
              ) : (
                !promo && (
                  <p id="promo-hint" className="mt-2 text-[12px] text-muted">
                    {t.promoHint}
                  </p>
                )
              )}
            </form>
          </div>

          <aside aria-label={t.summary} className="self-start rounded-[20px] bg-cream p-6 lg:sticky lg:top-[110px]">
            <h2 className="text-[22px] font-medium text-heading">{t.summary}</h2>
            <label htmlFor="ship-to" className="mt-5 block text-[14px] text-text-2">
              {t.shipTo}
            </label>
            <select
              id="ship-to"
              value={market.code}
              onChange={(e) => setMarket(e.target.value as MarketCode)}
              className="mt-2 h-12 w-full rounded-[10px] border border-[#d6c4b8] bg-white px-3 text-[15px]"
            >
              {marketOrder.map((m) => (
                <option key={m} value={m}>
                  {markets[m].nativeLabel} · {markets[m].currency}
                </option>
              ))}
            </select>
            <p className="mt-2 text-[12px] text-text-2">{t.shipToHelp}</p>
            <dl className="mt-6 space-y-3 border-t border-[#e3d2c7] pt-5 text-[15px] text-text-2">
              <Row k={t.subtotal(count)} v={price(totals.subtotal)} />
              {signedIn ? <Row k={t.member} v={`−${price(totals.memberDiscount)}`} accent /> : <p className="text-[12px] text-muted">{t.memberHint}</p>}
              {activePromo && <Row k={t.discount(activePromo.code)} v={`−${price(totals.promoDiscount)}`} accent />}
              <Row k={t.shipping} v={std.price === 0 ? t.shippingFree : price(std.price)} />
              <Row
                k={t.tax}
                v={rule.rule === "ddp" ? c.tax.ddp : rule.rule === "included" ? c.tax.included("") : `${c.tax.gst} ${price(gstEstimate?.tax ?? 0)}`}
              />
            </dl>
            <div className="mt-5 flex justify-between border-t border-[#e3d2c7] pt-5 text-[18px] font-semibold text-heading">
              <span>{t.estTotal}</span>
              <span>{price(gstEstimate ? gstEstimate.total : merchandise + std.price)}</span>
            </div>
            <Link href="/checkout" className="pill mt-6 w-full bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
              {t.checkout}
            </Link>
          </aside>
        </div>
      )}
      <ul className="mt-12 grid gap-3 text-[14px] text-text-2 md:grid-cols-3 md:gap-4">
        {t.trust.map(([title, text], i) => (
          <li key={title} className="rounded-[16px] border border-[#e3d2c7] p-5">
            <strong className="block text-heading">{title}</strong>
            {i === 2 ? `${tr(site.supportHours)} · ${site.supportEmail}` : text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{k}</dt>
      <dd className={`text-right ${accent ? "text-[#3f5a3a]" : ""}`}>{v}</dd>
    </div>
  );
}
