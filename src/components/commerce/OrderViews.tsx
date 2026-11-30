"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { formatMoney, markets } from "@/config/markets";
import { commerceCopy, formatDate } from "@/content/commerce";

import { asset } from "@/lib/basePath";
import { useStore } from "@/lib/store";
import { Steps } from "@/components/ui/Steps";
import { toast } from "@/components/ui/Toaster";
import { DemoBadge, Icon, StatusPill, gradientBtn } from "@/components/account/ui";
import { AddressLines, Totals } from "./OrderBits";

function useOrder() {
  const params = useSearchParams();
  const { findOrder, hydrated } = useStore();
  const no = params.get("no") ?? "";
  return { order: hydrated ? findOrder(no) : undefined, hydrated, no };
}

function NotFound() {
  const { market, signedIn } = useStore();
  const t = commerceCopy(market);
  return (
    <div className="container-site pb-28 pt-[150px] text-center">
      <p className="text-[18px] text-text-2">{t.complete.notFound}</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={signedIn ? "/account#orders" : "/account"} className="pill border border-heading text-heading">
          {t.passport.nav.orders}
        </Link>
        <Link href="/shop" className="pill bg-button-dark text-white">
          {t.cart.shop}
        </Link>
      </div>
    </div>
  );
}

/* ───────── 06 Order Complete — Figma 3872:49327 ───────── */

export function OrderComplete() {
  const { order, hydrated } = useOrder();
  const { market, signedIn } = useStore();
  const c = commerceCopy(market);
  const t = c.complete;
  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (!order) return <NotFound />;
  const om = markets[order.market];

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]" lang={market.contentLocale}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Steps current="Complete" />
        <DemoBadge label={c.demoBadge} />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-[64px]">
        <div className="animate-[ruba-fade_.5s_ease]">
          <span className="grid size-[64px] place-items-center rounded-full bg-[#dfe3d6] text-[#3f5a3a]">
            <Icon.check className="size-7" />
          </span>
          <p className="mt-4 text-[14px] text-text-2">{t.confirmed}</p>
          <h1 className="font-display mt-2 text-[40px] font-medium leading-tight text-heading md:text-[56px]">{t.title}</h1>
          <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-text-2">{t.lead}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-[auto_1fr]">
            <div className="rounded-[16px] bg-cream px-5 py-4">
              <p className="text-[13px] text-text-2">{t.number}</p>
              <p className="mt-1 flex items-center gap-2 text-[20px] font-semibold text-heading">
                #{order.number}
                <button
                  type="button"
                  aria-label={t.copy}
                  onClick={() => {
                    navigator.clipboard?.writeText(order.number).catch(() => undefined);
                    toast(t.copied);
                  }}
                  className="text-muted hover:text-heading"
                >
                  <Icon.copy className="size-4" />
                </button>
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-[16px] bg-[#ead6c9] px-5 py-4">
              <Icon.mail className="mt-0.5 size-5 shrink-0 text-button-dark" />
              <div>
                <p className="text-[15px] font-medium text-heading">{t.sentTo(order.email)}</p>
                <p className="text-[13px] text-text-2">
                  {t.spam} <span className="text-muted">({t.demoEmail})</span>
                </p>
              </div>
            </div>
          </div>

          <dl className="mt-4 space-y-2 rounded-[16px] bg-cream p-5 text-[15px] md:p-6">
            <Row k={t.shipTo}>
              <AddressLines a={order.address} label={om.label} />
            </Row>
            <Row k={t.items}>{order.lines.map((l) => `${l.name} × ${l.qty}`).join(" · ")}</Row>
            <Row k={t.delivery}>
              {order.delivery.method} · {formatDate(order.delivery.eta, market)}
            </Row>
            <Row k={t.tracking}>{order.delivery.tracking ?? t.trackingPending}</Row>
            <Row k={t.paid}>
              <span className="font-semibold">
                {formatMoney(order.total, order.currency)} {order.currency}
              </span>{" "}
              · {order.payment}
            </Row>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/order-details?no=${order.number}`} className={`pill ${gradientBtn}`}>
              {t.viewDetails}
            </Link>
            <Link href="/shop" className="pill border border-[#b9a08f] text-button-dark">
              {t.continue}
            </Link>
            <Link href="/support/shipping-returns" className="px-2 text-[15px] text-text-2 hover:text-heading">
              {t.howDelivery}
            </Link>
          </div>
        </div>

        <aside className="self-start rounded-[24px] bg-cream p-6">
          <div className="relative aspect-[419/290] overflow-hidden rounded-[16px]">
            <Image src={asset("/images/passport/device-starter.png")} alt="RUBA charging case with device modules and patch" fill sizes="420px" className="object-cover" />
          </div>
          <h2 className="mt-5 text-[22px] font-medium text-heading">{t.nextTitle}</h2>
          <p className="mt-2 text-[15px] leading-[1.6] text-text-2">{t.nextText}</p>
          <Link
            href={signedIn ? (order.lines.some((l) => l.includesDevice) ? `/account?register=${order.number}#devices` : "/account#orders") : "/account"}
            className={`pill mt-5 w-full ${gradientBtn}`}
          >
            {signedIn ? t.openPassport : t.signInPassport}
          </Link>
          <Link href="/support/how-to-use" className="mt-4 block text-[14px] text-text-2 hover:text-heading">
            {t.firstUse}
          </Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[100px_1fr] gap-3 md:grid-cols-[120px_1fr]">
      <dt className="text-text-2">{k}</dt>
      <dd className="text-heading">{children}</dd>
    </div>
  );
}

/* ───────── 06 Order Complete / Order Details — Figma 3872:49437 ───────── */

export function OrderDetails() {
  const { order, hydrated } = useOrder();
  const store = useStore();
  const { market, signedIn, devices } = store;
  const c = commerceCopy(market);
  const t = c.details;
  const router = useRouter();
  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (!order) return <NotFound />;
  const om = markets[order.market];
  const stage = order.status === "Processing" ? 1 : order.status === "Shipped" ? 2 : 3;
  const hasDevice = order.lines.some((l) => l.includesDevice);
  const registered = devices.some((d) => d.orderNumber === order.number);

  const reorder = () => {
    if (order.market !== market.code) {
      toast(t.otherMarket(om.label));
      return;
    }
    order.lines.forEach((l) => store.add(l.slug, l.qty));
    toast(t.reordered, { href: "/cart", cta: c.cart.title });
  };

  return (
    <div className="container-site pb-24 pt-[110px] md:pt-[130px]" lang={market.contentLocale}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={signedIn ? "/account#orders" : "/shop"} className="text-[14px] text-text-2 hover:text-heading">
          {signedIn ? t.back : c.complete.continue}
        </Link>
        {order.demo && <DemoBadge label={c.demoBadge} />}
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[40px] font-medium text-heading md:text-[52px]">{t.title}</h1>
          <p className="mt-1 text-[15px] text-text-2">
            #{order.number} · {t.placed} {formatDate(order.placedAt, market, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
          </p>
        </div>
        <StatusPill tone={order.status === "Delivered" ? "ok" : order.status === "Shipped" ? "warn" : "info"}>{t.statusText[order.status]}</StatusPill>
      </div>

      {/* Timeline */}
      <ol className="mt-8 grid grid-cols-4 gap-2 rounded-[20px] bg-cream p-5 md:p-6" aria-label={t.status}>
        {t.timeline.map((s, i) => (
          <li key={s} className="relative text-center">
            {i > 0 && <span aria-hidden className={`absolute right-1/2 top-[11px] h-[2px] w-full ${i <= stage ? "bg-[#8c6047]" : "bg-[#e3d2c7]"}`} />}
            <span
              className={`relative mx-auto grid size-6 place-items-center rounded-full text-[11px] ${i <= stage ? "bg-[#8c6047] text-white" : "border border-[#d6c4b8] bg-white text-muted"}`}
              aria-current={i === stage ? "step" : undefined}
            >
              {i < stage ? <Icon.check className="size-3.5" /> : i + 1}
            </span>
            <span className={`mt-2 block text-[12px] md:text-[14px] ${i <= stage ? "text-heading" : "text-muted"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-[50px]">
        <div className="space-y-6">
          <section className="rounded-[20px] bg-cream p-6">
            <h2 className="text-[20px] font-medium text-heading">{t.items}</h2>
            <ul className="mt-4 divide-y divide-[#e3d2c7]">
              {order.lines.map((l) => (
                <li key={l.slug} className="flex items-center gap-4 py-4">
                  <Image src={l.image} alt="" width={80} height={80} className="size-20 rounded-[10px] object-cover" />
                  <div className="flex-1">
                    <Link href={`/shop/${l.slug}`} className="text-[17px] text-heading hover:underline">
                      {l.name}
                    </Link>
                    <p className="text-[13px] text-text-2">
                      {formatMoney(l.unitPrice, order.currency)} × {l.qty}
                    </p>
                  </div>
                  <span className="text-[16px] font-medium text-heading">{formatMoney(l.unitPrice * l.qty, order.currency)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="grid gap-4 rounded-[20px] bg-cream p-6 text-[15px] md:grid-cols-2">
            <div>
              <h2 className="text-[13px] text-text-2">{c.complete.shipTo}</h2>
              <p className="mt-1 text-heading">
                <AddressLines a={order.address} label={om.label} />
              </p>
            </div>
            <div>
              <h2 className="text-[13px] text-text-2">{t.contact}</h2>
              <p className="mt-1 text-heading">{order.email}</p>
              <p className="text-heading">{order.address.phone}</p>
            </div>
            <div>
              <h2 className="text-[13px] text-text-2">{c.complete.delivery}</h2>
              <p className="mt-1 text-heading">{order.delivery.method}</p>
              <p className="text-text-2">
                {t.eta} {formatDate(order.delivery.eta, market)}
              </p>
            </div>
            <div>
              <h2 className="text-[13px] text-text-2">{t.carrier}</h2>
              <p className="mt-1 text-heading">{order.delivery.carrier}</p>
              <p className="text-text-2">{order.delivery.tracking ?? c.complete.trackingPending}</p>
            </div>
          </section>
          <div className="flex flex-wrap gap-3">
            {hasDevice && signedIn && (
              registered ? (
                <span className="pill border border-[#9fb393] text-[#3f5a3a]">
                  <Icon.check className="mr-1 size-4" /> {t.registered}
                </span>
              ) : (
                <button type="button" onClick={() => router.push(`/account?register=${order.number}#devices`)} className={`pill ${gradientBtn}`}>
                  {t.registerDevice}
                </button>
              )
            )}
            <button type="button" onClick={reorder} className="pill border border-heading text-heading">
              {t.reorder}
            </button>
            <Link href="/support/shipping-returns" className="pill border border-[#b9a08f] text-button-dark">
              {t.returns}
            </Link>
            <Link href="/support/faq#contact" className="pill border border-[#b9a08f] text-button-dark">
              {t.support}
            </Link>
          </div>
        </div>
        <aside className="self-start rounded-[20px] bg-cream p-6 lg:sticky lg:top-[110px]">
          <h2 className="text-[20px] font-medium text-heading">{t.totals}</h2>
          <Totals
            totals={{ subtotal: order.subtotal, memberDiscount: order.memberDiscount, promoDiscount: order.discount, shipping: order.shipping, tax: order.tax, total: order.total }}
            promo={order.discountLabel}
            currency={order.currency}
            shippingLabel={order.shippingLabel}
            taxLabel={order.taxLabel}
          />
          <p className="mt-4 border-t border-[#e3d2c7] pt-4 text-[14px] text-text-2">
            {t.payment}: <span className="text-heading">{order.payment}</span>
          </p>
        </aside>
      </div>
    </div>
  );
}


