"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/config/markets";
import { useStore } from "@/lib/store";
import { placeOrder } from "@/lib/checkout";
import { Steps } from "@/components/ui/Steps";

/**
 * Checkout — Figma "05 Checkout" (3872:48327) and its states: Shipping signed-in / form error,
 * Payment (card / PayPal / declined) and Order Review.
 * Steps 1 and 3 are fully functional on the front end. Payment stops at the integration
 * boundary in src/lib/checkout.ts — no order is ever marked as placed without a real provider.
 */
type Step = 1 | 2 | 3;
type Fields = { email: string; phone: string; firstName: string; lastName: string; street: string; apt: string; city: string; region: string; postal: string };
const empty: Fields = { email: "", phone: "", firstName: "", lastName: "", street: "", apt: "", city: "", region: "", postal: "" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address.";
  if (f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a phone number we can reach you on.";
  if (!f.firstName.trim()) e.firstName = "Enter your first name.";
  if (!f.lastName.trim()) e.lastName = "Enter your last name.";
  if (!f.street.trim()) e.street = "Enter a street address.";
  else if (/p\.?\s*o\.?\s*box/i.test(f.street)) e.street = "We can’t ship to P.O. boxes.";
  if (!f.city.trim()) e.city = "Enter a city.";
  if (!f.postal.trim()) e.postal = "Enter a postal code.";
  return e;
}

export default function CheckoutPage() {
  const { lines, subtotal, market, hydrated } = useStore();
  const [step, setStep] = useState<Step>(1);
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [placing, setPlacing] = useState(false);
  const [boundary, setBoundary] = useState(false);
  const price = (n: number) => formatPrice(n, market);

  if (hydrated && lines.length === 0) {
    return (
      <div className="container-site pb-28 pt-[150px] text-center">
        <h1 className="font-display text-[40px] font-medium text-heading">Checkout</h1>
        <p className="mt-4 text-text-2">Your cart is empty.</p>
        <Link href="/shop" className="pill mt-8 bg-button-dark text-white">
          Go to Shop
        </Link>
      </div>
    );
  }

  const field = (k: keyof Fields, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <div>
      <label htmlFor={k} className="text-[13px] text-text-2">
        {label} {optional && <span className="text-muted">Optional</span>}
      </label>
      <input
        id={k}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${k}-err` : undefined}
        className={`mt-1.5 h-12 w-full rounded-[10px] border bg-white px-4 text-[15px] outline-none focus:border-heading ${
          errors[k] ? "border-[#b4533c] bg-[#fdf3f0]" : "border-[#d6c4b8]"
        }`}
        {...props}
      />
      {errors[k] && (
        <p id={`${k}-err`} className="mt-1 text-[12px] text-[#b4533c]">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]">
      <Steps current="Checkout" />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[44px] font-medium text-heading md:text-[56px]">Checkout</h1>
          <p className="mt-1 text-[15px] text-text-2">Guest checkout · Enter your contact and shipping details.</p>
        </div>
        <ol className="flex items-center gap-3 text-[14px] text-text-2" aria-label="Checkout steps">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span
                aria-current={step === i + 1 ? "step" : undefined}
                className={`grid size-6 place-items-center rounded-full border text-[12px] ${step === i + 1 ? "border-heading bg-heading text-white" : "border-[#d6c4b8]"}`}
              >
                {i + 1}
              </span>
              {s}
              {i < 2 && <span className="mx-1 h-px w-8 bg-[#d6c4b8] md:w-16" aria-hidden />}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-[50px]">
        <div className="space-y-5">
          {step === 1 && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const errs = validate(f);
                setErrors(errs);
                if (Object.keys(errs).length === 0) setStep(2);
                else document.getElementById(Object.keys(errs)[0])?.focus();
              }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#e3c9b9] bg-cream p-5">
                <div>
                  <p className="font-medium text-heading">Have a RUBA Passport account?</p>
                  <p className="text-[13px] text-text-2">Sign in to use saved addresses and track your order. Or continue as a guest.</p>
                </div>
                <Link href="/account" className="rounded-full border border-heading px-6 py-2.5 text-[15px] text-heading">
                  Sign in
                </Link>
              </div>
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="sr-only">Contact</legend>
                <h2 className="text-[20px] font-medium text-heading">Contact</h2>
                <p className="text-[13px] text-text-2">We’ll send your order confirmation here.</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "name@example.com" })}
                  {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
                </div>
              </fieldset>
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="sr-only">Shipping address</legend>
                <h2 className="text-[20px] font-medium text-heading">Shipping address</h2>
                <p className="text-[13px] text-text-2">
                  Shipping to {market.label}. All fields are required unless marked optional.
                </p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {field("firstName", "First name", { autoComplete: "given-name" })}
                  {field("lastName", "Last name", { autoComplete: "family-name" })}
                  <div className="md:col-span-2">{field("street", "Street address", { autoComplete: "address-line1" })}</div>
                  <div className="md:col-span-2">{field("apt", "Apartment, suite, etc.", { autoComplete: "address-line2" }, true)}</div>
                  {field("city", "City", { autoComplete: "address-level2" })}
                  {field("postal", market.code === "us" ? "ZIP code" : "Postal code", { autoComplete: "postal-code" })}
                </div>
              </fieldset>
              <fieldset className="rounded-[20px] bg-cream p-6">
                <legend className="text-[20px] font-medium text-heading">Delivery method</legend>
                <p className="text-[13px] text-text-2">Ships internationally from Korea. Carriers and rates are confirmed by the shipping provider.</p>
                <p className="mt-4 rounded-[12px] border border-dashed border-muted p-4 text-[14px] text-text-2">
                  Delivery options will appear here once a shipping provider is connected.
                </p>
              </fieldset>
              <div className="flex items-center justify-between">
                <Link href="/cart" className="text-[15px] text-text-2 hover:text-heading">
                  ← Return to cart
                </Link>
                <button className="pill bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">Continue to payment</button>
              </div>
            </form>
          )}

          {step === 2 && (
            <section className="rounded-[20px] bg-cream p-6" aria-labelledby="pay-h">
              <h2 id="pay-h" className="text-[20px] font-medium text-heading">
                Payment
              </h2>
              <div role="note" className="mt-4 rounded-[12px] border border-dashed border-muted bg-white p-5 text-[15px] text-text-2">
                <strong className="block text-heading">Payment provider not connected</strong>
                Card and PayPal fields are rendered by the payment provider’s secure component. Connect a provider in{" "}
                <code className="rounded bg-ivory px-1">src/lib/checkout.ts</code> to enable this step. No card details are collected by this site.
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button type="button" onClick={() => setStep(1)} className="text-[15px] text-text-2 hover:text-heading">
                  ← Back to shipping
                </button>
                <button type="button" onClick={() => setStep(3)} className="pill bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white">
                  Review order
                </button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="rounded-[20px] bg-cream p-6" aria-labelledby="review-h">
              <h2 id="review-h" className="text-[20px] font-medium text-heading">
                Review
              </h2>
              <dl className="mt-4 grid gap-4 text-[15px] md:grid-cols-2">
                <div>
                  <dt className="text-text-2">Contact</dt>
                  <dd className="text-heading">
                    {f.email}
                    <br />
                    {f.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-text-2">Ship to</dt>
                  <dd className="text-heading">
                    {f.firstName} {f.lastName}
                    <br />
                    {f.street} {f.apt}
                    <br />
                    {f.city} {f.postal} · {market.label}
                  </dd>
                </div>
              </dl>
              {boundary && (
                <p role="alert" className="mt-5 rounded-[12px] bg-[#fdf3f0] p-4 text-[14px] text-[#8a3b28]">
                  Your order has not been placed — no payment provider is connected yet. Nothing has been charged.
                </p>
              )}
              <div className="mt-6 flex items-center justify-between">
                <button type="button" onClick={() => setStep(2)} className="text-[15px] text-text-2 hover:text-heading">
                  ← Back to payment
                </button>
                <button
                  type="button"
                  disabled={placing}
                  onClick={async () => {
                    setPlacing(true);
                    const r = await placeOrder(lines);
                    setPlacing(false);
                    if (!r.ok) setBoundary(true);
                  }}
                  className="pill bg-[linear-gradient(180deg,#c5a58f,#8c6047)] text-white disabled:opacity-60"
                >
                  {placing ? "Placing order…" : "Place order"}
                </button>
              </div>
            </section>
          )}
        </div>

        <aside aria-label="Order summary" className="self-start rounded-[20px] bg-cream p-6 lg:sticky lg:top-[110px]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[22px] font-medium text-heading">Order summary</h2>
            <Link href="/cart" className="text-[14px] text-text-2 hover:text-heading">
              Edit cart →
            </Link>
          </div>
          <ul className="mt-4 space-y-4 border-b border-[#e3d2c7] pb-5">
            {lines.map((l) => (
              <li key={l.slug + (l.option ?? "")} className="flex items-center gap-3 text-[14px]">
                <Image src={l.product.image} alt="" width={48} height={48} className="size-12 rounded-[8px] object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-heading">{l.product.name}</p>
                  <p className="text-text-2">Qty {l.qty}</p>
                </div>
                <span>{price(l.qty * l.product.price)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-[14px] text-text-2">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{price(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>Calculated after address</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estimated tax</dt>
              <dd>Calculated after address</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-[#e3d2c7] pt-4 text-[18px] font-semibold text-heading">
            <span>Estimated total</span>
            <span>{price(subtotal)}</span>
          </div>
          <p className="mt-1 text-right text-[12px] text-text-2">Charged in {market.currency}</p>
        </aside>
      </div>
    </div>
  );
}
