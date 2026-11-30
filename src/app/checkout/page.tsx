"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatPrice, type MarketCode } from "@/config/markets";
import { useStore } from "@/lib/store";
import {
  authorizeDemoPayment,
  computeTotals,
  etaRange,
  includesDevice,
  newOrderNumber,
  paymentMethods,
  promotions,
  shippingOptions,
  taxRule,
  type PaymentId,
  type ShippingId,
} from "@/lib/checkout";
import { commerceCopy, formatDate } from "@/content/commerce";
import { type Address, type Order } from "@/data/demo";
import { Steps } from "@/components/ui/Steps";
import { DemoBadge, Icon, inputCls } from "@/components/account/ui";
import { AddressLines, Totals } from "@/components/commerce/OrderBits";

/**
 * Checkout — Figma "05 Checkout" (3872:48327) and its states: Shipping signed-in (48469) / form error (48607),
 * Payment card (48757) / PayPal (48901) / declined (49040) and Order Review (49192).
 * Demo payment (guideline §11): the order is created in the browser session only — nothing is charged or sent.
 */
type Step = 1 | 2 | 3;
type Fields = { email: string; phone: string } & Omit<Address, "country" | "phone">;
type FieldKey = keyof Fields;

const empty: Fields = { email: "", phone: "", firstName: "", lastName: "", street: "", apt: "", city: "", region: "", postal: "" };

const postalRule: Record<MarketCode, RegExp> = { us: /^\d{5}(-\d{4})?$/, sg: /^\d{6}$/, tw: /^\d{3}(\d{2,3})?$/ };

export default function CheckoutPage() {
  const store = useStore();
  const { lines, market, hydrated, signedIn, email: memberEmail, profile, promoCode, benefitUses, setCheckoutLocked } = store;
  const savedAddress = profile?.address;
  const savedPhone = profile?.phone;
  const c = commerceCopy(market);
  const t = c.checkout;
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [ship, setShip] = useState<ShippingId>("standard");
  const [pay, setPay] = useState<PaymentId>("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [cardErr, setCardErr] = useState<Partial<Record<keyof typeof card, string>>>({});
  const [placing, setPlacing] = useState(false);
  const [declined, setDeclined] = useState<string | null>(null);
  const done = useRef(false);
  const price = (n: number) => formatPrice(n, market);


  // A market change resets the address form (different fields) and payment method.
  const lastMarket = useRef(market.code);
  useEffect(() => {
    if (lastMarket.current === market.code) return;
    lastMarket.current = market.code;
    setStep(1);
    setErrors({});
    setPay("card");
    setF((prev) => ({ ...empty, email: prev.email, phone: prev.phone }));
  }, [market.code]);

  // (Declared after the reset above so that, on a market change, the reset runs first and the
  // saved address is filled back in — effects run in declaration order.)
  // Prefill for the signed-in demo member: their e-mail, plus the saved US address / phone when the
  // account has one (only the reference account TINO does — other demo users start empty).
  // Runs on entry and after a market change; never overwrites an address the shopper has started typing.
  // Markets with no saved address (TW / SG) start with empty address fields and the member e-mail.
  useEffect(() => {
    if (!hydrated || !signedIn) return;
    setF((prev) => {
      const typed = (["firstName", "lastName", "street", "apt", "city", "region", "postal"] as const).some((k) => prev[k]);
      if (typed) return prev;
      const contact = {
        email: prev.email || (memberEmail ?? ""),
        // the demo member's saved phone is a US number: keep it for the US only
        phone: savedPhone ? (market.code === "us" ? prev.phone || savedPhone : prev.phone === savedPhone ? "" : prev.phone) : prev.phone,
      };
      return market.code === "us" && savedAddress ? { ...prev, ...savedAddress, ...contact } : { ...prev, ...contact };
    });
  }, [hydrated, signedIn, memberEmail, market.code, savedAddress, savedPhone]);

  // Freeze the country from payment onwards so the amount can't change mid-payment (guideline §06).
  useEffect(() => {
    setCheckoutLocked(step >= 2);
    return () => setCheckoutLocked(false);
  }, [step, setCheckoutLocked]);

  const usedBenefits = benefitUses.filter((u) => u.demo).map((u) => u.id);
  const promoRaw = promoCode ? promotions.find((p) => p.code === promoCode) ?? null : null;
  const promo = promoRaw && (!promoRaw.memberOnly || (signedIn && !(promoRaw.benefitId && usedBenefits.includes(promoRaw.benefitId)))) ? promoRaw : null;
  const priced = lines.map((l) => ({ qty: l.qty, unitPrice: l.product.price }));
  const totals = computeTotals(priced, market, { promo, member: signedIn, shipping: ship });
  const merchandise = totals.subtotal - totals.memberDiscount - totals.promoDiscount;
  const options = shippingOptions(market.code, merchandise, signedIn);
  const today = useMemo(() => new Date(), []);

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (done.current) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (lines.length === 0) {
    return (
      <div className="container-site pb-28 pt-[150px] text-center" lang={market.contentLocale}>
        <h1 className="font-display text-[40px] font-medium text-heading">{t.title}</h1>
        <p className="mt-4 text-text-2">{t.empty}</p>
        <Link href="/shop" className="pill mt-8 bg-button-dark text-white">
          {t.toShop}
        </Link>
      </div>
    );
  }

  const label = (k: FieldKey) =>
    ({
      email: t.email,
      phone: t.phone,
      firstName: t.firstName,
      lastName: t.lastName,
      street: t.street,
      apt: t.apt,
      city: t.city,
      region: t.region,
      postal: t.postal,
    })[k];

  function validate(): Partial<Record<FieldKey, string>> {
    const e: Partial<Record<FieldKey, string>> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = t.errors.email;
    if (f.phone.replace(/\D/g, "").length < 8) e.phone = t.errors.phone;
    if (!f.firstName.trim()) e.firstName = t.errors.firstName;
    if (!f.lastName.trim()) e.lastName = t.errors.lastName;
    if (!f.street.trim()) e.street = t.errors.street;
    else if (/p\.?\s*o\.?\s*box|郵政信箱/i.test(f.street)) e.street = t.errors.pobox;
    if (market.code !== "sg" && !f.city.trim()) e.city = t.errors.city;
    if (market.code !== "sg" && !f.region.trim()) e.region = t.errors.region;
    if (!postalRule[market.code].test(f.postal.trim())) e.postal = t.errors.postal;
    return e;
  }

  function validateCard() {
    const e: Partial<Record<keyof typeof card, string>> = {};
    if (pay !== "card") return e;
    const digits = card.number.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) e.number = t.invalidCard;
    const m = card.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m || +m[1] < 1 || +m[1] > 12) e.expiry = t.errExpiry;
    if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = t.errCvc;
    if (!card.name.trim()) e.name = t.errName;
    return e;
  }

  const input = (k: FieldKey, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <div>
      <label htmlFor={`co-${k}`} className="text-[13px] text-text-2">
        {label(k)} {optional && <span className="text-muted">({t.optional})</span>}
      </label>
      <input
        id={`co-${k}`}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `co-${k}-err` : undefined}
        className={inputCls(Boolean(errors[k]))}
        {...props}
      />
      {errors[k] && (
        <p id={`co-${k}-err`} className="mt-1 text-[12px] text-[#b4533c]">
          {errors[k]}
        </p>
      )}
    </div>
  );

  const eta = (id: ShippingId) => {
    const o = options.find((x) => x.id === id)!;
    const [a, b] = etaRange(today, o.minDays, o.maxDays);
    return `${formatDate(a, market, { month: "short", day: "numeric" })} – ${formatDate(b, market, { month: "short", day: "numeric" })}`;
  };

  async function placeOrder() {
    setPlacing(true);
    setDeclined(null);
    const r = await authorizeDemoPayment({ method: pay, cardNumber: card.number }, t.methods);
    if (!r.ok) {
      setPlacing(false);
      setDeclined(r.reason === "declined" ? t.declined : t.invalidCard);
      setStep(2);
      return;
    }
    const opt = options.find((o) => o.id === ship)!;
    const [, latest] = etaRange(today, opt.minDays, opt.maxDays);
    const number = newOrderNumber(store.orderNumbersInUse);
    const order: Order = {
      number,
      placedAt: new Date().toISOString(),
      market: market.code,
      currency: market.currency,
      lines: lines.map((l) => ({
        slug: l.slug,
        name: l.product.name,
        qty: l.qty,
        unitPrice: l.product.price,
        image: l.product.image,
        includesDevice: includesDevice(l.slug),
      })),
      subtotal: totals.subtotal,
      discount: totals.promoDiscount,
      discountLabel: promo?.code,
      memberDiscount: totals.memberDiscount,
      shipping: totals.shipping,
      shippingLabel: ship === "standard" ? t.standard : t.express,
      tax: totals.tax,
      taxLabel: taxRule[market.code].rule === "ddp" ? c.tax.ddp : taxRule[market.code].rule === "included" ? c.tax.included(price(totals.taxIncluded)) : c.tax.gst,
      total: totals.total,
      status: "Processing",
      email: f.email.trim(),
      address: { ...f, country: market.code } as Address,
      payment: r.label,
      delivery: { method: ship === "standard" ? t.standard : t.express, eta: latest.toISOString().slice(0, 10), carrier: market.code === "tw" ? "DHL Express · 台灣通關" : "DHL eCommerce" },
      demo: true,
    };
    done.current = true;
    const todayISO = new Date().toISOString().slice(0, 10);
    if (signedIn && promo?.benefitId) store.redeemBenefit({ id: promo.benefitId, label: "10% OFF Coupon", date: todayISO, orderNumber: number });
    if (signedIn && ship === "standard" && totals.shipping === 0) store.redeemBenefit({ id: "freeship", label: "Free Shipping", date: todayISO, orderNumber: number });
    store.addOrder(order);
    setCheckoutLocked(false);
    router.push(`/order-complete?no=${number}`);
  }

  const stepper = (
    <ol className="flex items-center gap-3 text-[14px] text-text-2" aria-label="Checkout steps">
      {t.stepNames.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            aria-current={step === i + 1 ? "step" : undefined}
            className={`grid size-6 place-items-center rounded-full border text-[12px] transition-colors ${
              step === i + 1 ? "border-heading bg-heading text-white" : step > i + 1 ? "border-[#8c6047] bg-[#8c6047] text-white" : "border-[#d6c4b8]"
            }`}
          >
            {step > i + 1 ? <Icon.check className="size-3.5" /> : i + 1}
          </span>
          {s}
          {i < 2 && <span className="mx-1 h-px w-8 bg-[#d6c4b8] md:w-16" aria-hidden />}
        </li>
      ))}
    </ol>
  );

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]" lang={market.contentLocale}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Steps current="Checkout" />
        <DemoBadge label={c.demoBadge} />
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[44px] font-medium text-heading md:text-[56px]">{t.title}</h1>
          <p className="mt-1 text-[15px] text-text-2">{signedIn ? t.memberLead(profile?.name ?? "") : t.guestLead}</p>
        </div>
        {stepper}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-[50px]">
        <div className="space-y-5">
          {step === 1 && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const errs = validate();
                setErrors(errs);
                if (Object.keys(errs).length === 0) {
                  setStep(2);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } else document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
              }}
              className="space-y-5"
            >
              {!signedIn && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#e3c9b9] bg-cream p-5">
                  <div>
                    <p className="font-medium text-heading">{t.haveAccount}</p>
                    <p className="text-[13px] text-text-2">{t.haveAccountText}</p>
                  </div>
                  <Link href="/account?next=checkout" className="rounded-full border border-heading px-6 py-2.5 text-[15px] text-heading hover:bg-heading hover:text-white">
                    {t.signIn}
                  </Link>
                </div>
              )}
              {Object.keys(errors).length > 0 && (
                <p role="alert" className="rounded-[12px] bg-[#fdf3f0] px-4 py-3 text-[14px] text-[#8a3b28]">
                  {t.formError}
                </p>
              )}
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="sr-only">{t.contact}</legend>
                <h2 className="text-[20px] font-medium text-heading">{t.contact}</h2>
                <p className="text-[13px] text-text-2">{t.contactHelp}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {input("email", { type: "email", autoComplete: "email", placeholder: "name@example.com" })}
                  {input("phone", { type: "tel", autoComplete: "tel", placeholder: market.code === "us" ? "(555) 555-0100" : market.code === "sg" ? "+65 9123 4567" : "0912 345 678" })}
                </div>
              </fieldset>
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="sr-only">{t.shippingAddress}</legend>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-[20px] font-medium text-heading">{t.shippingAddress}</h2>
                  {signedIn && market.code === "us" && savedAddress && (
                    <button type="button" onClick={() => setF({ ...f, ...savedAddress })} className="text-[13px] text-heading underline underline-offset-4">
                      {t.savedAddress}
                    </button>
                  )}
                </div>
                <p className="text-[13px] text-text-2">{t.shippingTo(market.label)}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {market.code === "tw" ? (
                    <>
                      {input("lastName", { autoComplete: "family-name" })}
                      {input("firstName", { autoComplete: "given-name" })}
                      {input("city", { autoComplete: "address-level1", placeholder: "台北市" })}
                      {input("region", { autoComplete: "address-level2", placeholder: "大安區" })}
                      <div className="md:col-span-2">{input("street", { autoComplete: "address-line1", placeholder: "忠孝東路四段 100 號 5 樓" })}</div>
                      {input("apt", { autoComplete: "address-line2" }, true)}
                      {input("postal", { autoComplete: "postal-code", inputMode: "numeric", placeholder: "106" })}
                    </>
                  ) : (
                    <>
                      {input("firstName", { autoComplete: "given-name" })}
                      {input("lastName", { autoComplete: "family-name" })}
                      <div className="md:col-span-2">{input("street", { autoComplete: "address-line1", placeholder: market.code === "sg" ? "Blk 123 Orchard Road" : "" })}</div>
                      <div className="md:col-span-2">{input("apt", { autoComplete: "address-line2", placeholder: market.code === "sg" ? "#08-15" : "" }, true)}</div>
                      {market.code === "us" && input("city", { autoComplete: "address-level2" })}
                      {market.code === "us" && input("region", { autoComplete: "address-level1", placeholder: "TX" })}
                      {input("postal", { autoComplete: "postal-code", inputMode: "numeric", placeholder: market.code === "sg" ? "238823" : "78704" })}
                    </>
                  )}
                </div>
              </fieldset>
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="text-[20px] font-medium text-heading">{t.delivery}</legend>
                <p className="text-[13px] text-text-2">{t.deliveryHelp}</p>
                <div className="mt-4 space-y-3">
                  {options.map((o) => (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-4 rounded-[14px] border bg-white p-4 transition-colors ${
                        ship === o.id ? "border-heading shadow-[0_0_0_1px_var(--color-heading)]" : "border-[#d6c4b8] hover:border-muted"
                      }`}
                    >
                      <input type="radio" name="ship" value={o.id} checked={ship === o.id} onChange={() => setShip(o.id)} className="size-4 accent-[#4f2a17]" />
                      <span className="flex-1">
                        <span className="block text-[15px] font-medium text-heading">{o.id === "standard" ? t.standard : t.express}</span>
                        <span className="block text-[13px] text-text-2">
                          {t.days(o.minDays, o.maxDays)} · {t.arrives(eta(o.id))}
                        </span>
                      </span>
                      <span className="text-[15px] font-medium text-heading">{o.price === 0 ? t.free : price(o.price)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="flex items-center justify-between">
                <Link href="/cart" className="text-[15px] text-text-2 hover:text-heading">
                  {t.backToCart}
                </Link>
                <button className="pill bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">{t.toPayment}</button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const errs = validateCard();
                setCardErr(errs);
                if (Object.keys(errs).length) return;
                setDeclined(null);
                setStep(3);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-[20px] bg-cream p-6"
              aria-labelledby="pay-h"
            >
              <h2 id="pay-h" className="text-[20px] font-medium text-heading">
                {t.payment}
              </h2>
              <p className="text-[13px] text-text-2">{t.paymentHelp}</p>
              {declined && (
                <p role="alert" className="mt-4 rounded-[12px] border border-[#e8b9a8] bg-[#fdf3f0] p-4 text-[14px] text-[#8a3b28]">
                  {declined}
                </p>
              )}
              <div className="mt-4 space-y-3" role="radiogroup" aria-label={t.payment}>
                {paymentMethods[market.code].map((m) => (
                  <div key={m} className={`rounded-[14px] border bg-white transition-colors ${pay === m ? "border-heading shadow-[0_0_0_1px_var(--color-heading)]" : "border-[#d6c4b8]"}`}>
                    <label className="flex cursor-pointer items-center gap-4 p-4">
                      <input type="radio" name="pay" value={m} checked={pay === m} onChange={() => setPay(m)} className="size-4 accent-[#4f2a17]" />
                      <span className="flex-1 text-[15px] font-medium text-heading">{t.methods[m]}</span>
                      <PayMark id={m} />
                    </label>
                    {pay === m && m === "card" && (
                      <div className="grid gap-4 border-t border-[#eee2da] p-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                          <label htmlFor="cc-number" className="text-[13px] text-text-2">
                            {t.cardNumber}
                          </label>
                          <input
                            id="cc-number"
                            inputMode="numeric"
                            autoComplete="off"
                            value={card.number}
                            onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 23) })}
                            placeholder="4242 4242 4242 4242"
                            aria-invalid={Boolean(cardErr.number)}
                            aria-describedby="cc-hint"
                            className={inputCls(Boolean(cardErr.number))}
                          />
                          <p id="cc-hint" className={`mt-1 text-[12px] ${cardErr.number ? "text-[#b4533c]" : "text-muted"}`}>
                            {cardErr.number ?? t.cardHint}
                          </p>
                        </div>
                        <CardField id="cc-exp" label={t.expiry} value={card.expiry} err={cardErr.expiry} placeholder="12/28" onChange={(v) => setCard({ ...card, expiry: v.replace(/[^\d/ ]/g, "").slice(0, 7) })} />
                        <CardField id="cc-cvc" label={t.cvc} value={card.cvc} err={cardErr.cvc} placeholder="123" onChange={(v) => setCard({ ...card, cvc: v.replace(/\D/g, "").slice(0, 4) })} />
                        <div className="md:col-span-2">
                          <CardField id="cc-name" label={t.nameOnCard} value={card.name} err={cardErr.name} placeholder={`${f.firstName} ${f.lastName}`.trim()} onChange={(v) => setCard({ ...card, name: v })} />
                        </div>
                      </div>
                    )}
                    {pay === m && m !== "card" && <p className="border-t border-[#eee2da] p-4 text-[13px] text-text-2">{t.walletNote(t.methods[m])}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-2 text-[12px] text-muted">
                <Icon.lock className="size-4" /> {t.lockNote}
              </p>
              <div className="mt-6 flex items-center justify-between">
                <button type="button" onClick={() => setStep(1)} className="text-[15px] text-text-2 hover:text-heading">
                  {t.backToShipping}
                </button>
                <button type="submit" className="pill bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
                  {t.review}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <section className="rounded-[20px] bg-cream p-6" aria-labelledby="review-h">
              <h2 id="review-h" className="text-[20px] font-medium text-heading">
                {t.reviewTitle}
              </h2>
              <dl className="mt-4 grid gap-5 text-[15px] md:grid-cols-3">
                <div>
                  <dt className="flex items-center justify-between text-text-2">
                    {t.contact}
                    <button type="button" onClick={() => setStep(1)} className="text-[12px] underline">
                      {t.edit}
                    </button>
                  </dt>
                  <dd className="mt-1 text-heading">
                    {f.email}
                    <br />
                    {f.phone}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center justify-between text-text-2">
                    {t.shipTo}
                    <button type="button" onClick={() => setStep(1)} className="text-[12px] underline">
                      {t.edit}
                    </button>
                  </dt>
                  <dd className="mt-1 text-heading">
                    <AddressLines a={{ ...f, country: market.code, phone: f.phone }} label={market.label} />
                    <span className="mt-1 block text-[13px] text-text-2">
                      {ship === "standard" ? t.standard : t.express} · {t.arrives(eta(ship))}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center justify-between text-text-2">
                    {t.payWith}
                    <button type="button" onClick={() => setStep(2)} className="text-[12px] underline">
                      {t.edit}
                    </button>
                  </dt>
                  <dd className="mt-1 text-heading">
                    {t.methods[pay]}
                    {pay === "card" && card.number && ` •••• ${card.number.replace(/\D/g, "").slice(-4)}`}
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex items-center justify-between">
                <button type="button" onClick={() => setStep(2)} className="text-[15px] text-text-2 hover:text-heading">
                  {t.backToPayment}
                </button>
                <button
                  type="button"
                  disabled={placing}
                  onClick={placeOrder}
                  className="pill min-w-[200px] bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white disabled:opacity-70"
                >
                  {placing ? (
                    <span className="flex items-center gap-2">
                      <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                      {t.placing}
                    </span>
                  ) : (
                    `${t.place} · ${price(totals.total)}`
                  )}
                </button>
              </div>
            </section>
          )}
        </div>

        <aside aria-label={t.summary} className="self-start rounded-[20px] bg-cream p-6 lg:sticky lg:top-[110px]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[22px] font-medium text-heading">{t.summary}</h2>
            {step === 1 && (
              <Link href="/cart" className="text-[14px] text-text-2 hover:text-heading">
                {t.editCart}
              </Link>
            )}
          </div>
          <ul className="mt-4 space-y-4 border-b border-[#e3d2c7] pb-5">
            {lines.map((l) => (
              <li key={l.slug + (l.option ?? "")} className="flex items-center gap-3 text-[14px]">
                <Image src={l.product.image} alt="" width={48} height={48} className="size-12 rounded-[8px] object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-heading">{l.product.name}</p>
                  <p className="text-text-2">{t.qty(l.qty)}</p>
                </div>
                <span>{price(l.qty * l.product.price)}</span>
              </li>
            ))}
          </ul>
          <Totals totals={totals} promo={promo?.code} currency={market.currency} />
          <p className="mt-1 text-right text-[12px] text-text-2">{t.chargedIn(market.currency)}</p>
        </aside>
      </div>
    </div>
  );
}

function CardField({ id, label, value, err, placeholder, onChange }: { id: string; label: string; value: string; err?: string; placeholder?: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13px] text-text-2">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(err)}
        aria-describedby={err ? `${id}-err` : undefined}
        className={inputCls(Boolean(err))}
      />
      {err && (
        <p id={`${id}-err`} className="mt-1 text-[12px] text-[#b4533c]">
          {err}
        </p>
      )}
    </div>
  );
}

function PayMark({ id }: { id: PaymentId }) {
  const map: Record<PaymentId, [string, string]> = {
    card: ["VISA · MC · AMEX", "bg-[#eadfd7] text-button-dark"],
    paypal: ["PayPal", "bg-[#ffc43a] text-[#253b80]"],
    applepay: [" Pay", "bg-black text-white"],
    linepay: ["LINE Pay", "bg-[#06c755] text-white"],
    jkopay: ["街口", "bg-[#d71f26] text-white"],
    paynow: ["PayNow", "bg-[#7c1a78] text-white"],
    grabpay: ["GrabPay", "bg-[#00b14f] text-white"],
  };
  const [txt, cls] = map[id];
  return <span className={`rounded-[6px] px-2 py-1 text-[11px] font-bold tracking-[0.02em] ${cls}`}>{txt}</span>;
}
