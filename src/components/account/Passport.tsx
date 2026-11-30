"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatMoney, marketOrder, markets, type MarketCode } from "@/config/markets";
import { commerceCopy, formatDate } from "@/content/commerce";
import { useT } from "@/i18n";
import { BENEFITS_FOR_NEXT_TIER, benefits, tierInfo, type Benefit, type Device, type Order } from "@/data/demo";
import { asset } from "@/lib/basePath";
import { useStore } from "@/lib/store";
import { toast } from "@/components/ui/Toaster";
import { DemoBadge, Icon, Modal, StatusPill, inputCls } from "./ui";

export type PassportTab = "membership" | "devices" | "orders" | "benefits";
const TABS: PassportTab[] = ["membership", "devices", "orders", "benefits"];

function readTab(): PassportTab {
  const h = typeof window === "undefined" ? "" : window.location.hash.replace("#", "");
  return (TABS as string[]).includes(h) ? (h as PassportTab) : "membership";
}

/**
 * RUBA Passport — Figma "My page_Account / RUBA Passport" (3872:50486 / 50661 / 50825 / 50981).
 * The four sections are tabs addressed by URL hash (#membership, #devices, #orders, #benefits) so the
 * footer links and back/forward keep working.
 */
export function Passport() {
  const { market, signOut } = useStore();
  const c = commerceCopy(market);
  const t = c.passport;
  const router = useRouter();
  const [tab, setTab] = useState<PassportTab>("membership");

  useEffect(() => {
    const sync = () => setTab(readTab());
    sync();
    // Next.js <Link href="/account#x"> uses history.pushState (no hashchange) — re-read after clicks too.
    const onClick = () => [0, 60, 250].forEach((ms) => setTimeout(sync, ms));
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const go = (k: PassportTab) => {
    if (k === tab) return;
    history.pushState(null, "", `#${k}`);
    setTab(k);
    document.getElementById("passport-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const navIcon = { membership: Icon.user, devices: Icon.device, orders: Icon.box, benefits: Icon.gift };

  return (
    <div lang={market.contentLocale}>
      {/* Hero — 1440 × 435 */}
      <section className="relative isolate h-[340px] overflow-hidden md:h-auto md:aspect-[1440/435]">
        <Image src={asset("/images/passport/hero.png")} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent from-30% to-[rgb(87_56_40/0.55)]" />
        <div className="container-site flex h-full flex-col justify-end pb-10 text-cream md:pb-8 lg:pb-[58px]">
          <h1 className="font-display text-[38px] font-semibold leading-tight md:text-[44px] lg:text-[56px]">{t.heroTitle}</h1>
          <p className="mt-2 text-[17px] md:text-[20px]">{t.heroSub}</p>
        </div>
      </section>

      <div className="container-site grid gap-8 pb-24 pt-10 lg:grid-cols-[237px_minmax(0,1fr)] lg:gap-[67px] lg:pt-[84px]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-[110px] lg:self-start">
          <div className="hidden justify-center lg:flex">
            <Image src={asset("/images/passport/book.png")} alt="RUBA Passport booklet" width={180} height={270} className="h-auto w-[150px] drop-shadow-[0_10px_20px_rgb(60_48_44/0.25)] xl:w-[180px]" />
          </div>
          <nav aria-label="RUBA Passport" className="mt-0 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:mt-12 lg:grid-cols-1 lg:gap-4">
            {TABS.map((k) => {
              const I = navIcon[k];
              const active = k === tab;
              return (
                <a
                  key={k}
                  href={`#${k}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(k);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-[48px] items-center gap-3 rounded-full border px-5 text-[15px] transition-colors lg:px-[30px] lg:text-[16px] ${
                    active
                      ? "border-transparent bg-[linear-gradient(180deg,#b48d75,#8c6047)] text-white"
                      : "border-[#b9a08f] text-button-dark hover:bg-[#f3e6dd]"
                  }`}
                >
                  <I className="size-5 shrink-0" />
                  {t.nav[k]}
                </a>
              );
            })}
          </nav>
          <div className="mt-5 hidden border-t border-[#d9c8bc] lg:block" />
          <button
            type="button"
            onClick={() => {
              signOut();
              toast(t.signedOut);
              router.push("/account");
            }}
            className="mx-auto mt-4 flex items-center gap-3 rounded-full px-4 py-1.5 text-[15px] text-button-dark hover:bg-[#f3e6dd] lg:mt-5"
          >
            <Icon.signOut className="size-5" />
            {t.signOut}
          </button>
          <div className="mt-8 hidden lg:block">
            <p className="text-[18px] font-medium text-heading">{t.helpTitle}</p>
            <p className="mt-1 text-[13px] text-text-2">{t.helpText}</p>
            <Link href="/support/faq#contact" className="mt-4 inline-flex rounded-full border border-[#b9a08f] px-6 py-1.5 text-[14px] text-button-dark hover:bg-[#f3e6dd]">
              {t.contact} →
            </Link>
          </div>
        </aside>

        {/* Panel */}
        <section id="passport-panel" aria-label={t.nav[tab]} className="scroll-mt-[100px] rounded-[32px] bg-[#f3e5dc] px-5 py-8 md:px-[84px] md:py-[50px]">
          <div className="mb-6 flex justify-end">
            <DemoBadge label={c.demoBadge} />
          </div>
          <div key={tab} className="animate-[ruba-fade_.35s_ease]">
            {tab === "membership" && <Membership />}
            {tab === "devices" && <Devices />}
            {tab === "orders" && <Orders />}
            {tab === "benefits" && <Benefits goOrders={() => go("orders")} />}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── My Membership ───────────────────────── */

function Membership() {
  const { market, setMarket, profile } = useStore();
  const t = commerceCopy(market).passport;
  const { t: tr } = useT();
  const [setting, setSetting] = useState<string | null>(null);
  if (!profile) return null;
  const fmt = (d: string) => formatDate(d, markets.us, { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  const displayName = profile.name.toUpperCase();
  const mrzName = displayName.replace(/[^A-Z]+/g, "<");
  const country = { us: "USA", tw: "TWN", sg: "SGP" }[profile.region];
  const mrz = `P<RUBA<<${mrzName}<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
  const mrz2 = `${profile.memberId}${country}${profile.memberSince.replace(/-/g, "").slice(2)}PLUS<<<<<<<<<<<<<<<<<<`.slice(0, 44);

  return (
    <div className="space-y-12">
      {/* Digital passport card */}
      <div>
        <div className="relative mx-auto aspect-[852/502] w-full max-w-[760px] overflow-hidden rounded-[20px] shadow-[0_14px_40px_rgb(87_56_40/0.22)] transition-transform duration-500 ease-[var(--ease-premium)] hover:-translate-y-1">
          <Image src={asset("/images/passport/card-bg.png")} alt="" fill sizes="(min-width:1024px) 760px, 100vw" className="object-cover" />
          <div className="absolute inset-0 grid grid-rows-[auto_1fr_auto] px-[5.5%] pb-[4%] pt-[4.5%] text-[#6b4a3a]">
            <div className="flex items-center gap-[3%]">
              <span className="font-display text-[clamp(16px,3.4vw,28px)] font-medium tracking-[0.18em]">RUBA</span>
              <span className="h-[70%] w-px bg-[#b39283]" aria-hidden />
              <span className="leading-tight">
                <span className="block text-[clamp(8px,1.5vw,13px)] font-semibold tracking-[0.08em]">{t.card.brand}</span>
                <span className="block text-[clamp(6px,1vw,9px)] tracking-[0.2em]">{t.card.sub}</span>
              </span>
              <span className="ml-auto hidden text-[clamp(6px,0.9vw,9px)] tracking-[0.2em] sm:block">{t.card.journey}</span>
            </div>
            <div className="mt-[3.5%] flex gap-[4%]">
              <div className="relative aspect-[193/250] w-[23%] shrink-0 overflow-hidden rounded-[10px]">
                {/* Figma card model photo — the same for every member (never initials or another image) */}
                <Image src={profile.portrait ?? asset("/images/passport/portrait.png")} alt="" fill sizes="180px" className="object-cover" />
              </div>
              <dl className="grid flex-1 grid-cols-2 content-start gap-x-[6%] gap-y-[7%] text-[clamp(8px,1.6vw,15px)] font-medium">
                {/* MEMBER NAME = the signed-in email, exactly as entered; wraps (max 2 lines) inside its own column */}
                <div className="min-w-0">
                  <dt className="text-[clamp(5px,0.85vw,8px)] tracking-[0.18em] text-[#a2806f]">{t.card.name}</dt>
                  <dd title={profile.email} className="mt-1 line-clamp-2 break-all text-[0.86em] leading-[1.25] tracking-[0.02em]">
                    {profile.email}
                  </dd>
                </div>
                <Field k={t.card.id} v={profile.memberId} />
                <div>
                  <dt className="text-[clamp(5px,0.85vw,8px)] tracking-[0.18em] text-[#a2806f]">{t.card.tier}</dt>
                  <dd className="mt-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#b99785] px-[0.8em] py-[0.15em] text-[0.75em] tracking-[0.08em] text-white">
                      {tr("PLUS MEMBER")} <Icon.crown className="size-[1em]" />
                    </span>
                  </dd>
                </div>
                <Field k={t.card.region} v={markets[profile.region].label.toUpperCase()} />
                <Field k={t.card.since} v={fmt(profile.memberSince)} />
                <Field k={t.card.valid} v={fmt(profile.validThru)} />
              </dl>
            </div>
            <div className="flex items-end gap-[3%] font-mono text-[clamp(6px,1.25vw,12px)] tracking-[0.12em] text-[#8d6a59]">
              <p className="min-w-0 flex-1 truncate leading-[1.5]" aria-hidden>
                {mrz}
                <br />
                {mrz2}
              </p>
              <span
                aria-hidden
                className="hidden h-[2.2em] w-[18%] shrink-0 sm:block"
                style={{ background: "repeating-linear-gradient(90deg,#6b4a3a 0 1px,transparent 1px 3px,#6b4a3a 3px 5px,transparent 5px 6px)" }}
              />
            </div>
          </div>
        </div>
        <p className="mx-auto mt-3 max-w-[760px] text-right text-[14px] text-muted">
          {profile.email} ·{" "}
          <button type="button" onClick={() => setSetting(t.editProfile)} className="underline-offset-4 hover:text-heading hover:underline">
            {t.editProfile}
          </button>
        </p>
      </div>

      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.settings}</h2>
        <ul className="mt-5 divide-y divide-[#e3d2c7] rounded-[16px] border border-[#dcc9bd] bg-cream">
          {t.settingsRows.map(([title, sub], i) => {
            const I = [Icon.user, Icon.mail, Icon.lock, Icon.shield][i];
            return (
              <li key={title}>
                <button type="button" onClick={() => setSetting(title)} className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[#fbf3ee] md:px-6">
                  <I className="size-7 shrink-0 text-button-dark" />
                  <span className="flex-1">
                    <span className="block text-[17px] text-heading">{title}</span>
                    <span className="block text-[13px] text-text-2">{sub}</span>
                  </span>
                  <Icon.chevron className="size-6 text-muted" />
                </button>
              </li>
            );
          })}
          <li className="flex flex-wrap items-center gap-4 px-5 py-4 md:px-6">
            <Icon.globe className="size-7 shrink-0 text-button-dark" />
            <span className="flex-1">
              <span className="block text-[17px] text-heading">{t.regionLang}</span>
              <span className="block text-[13px] text-text-2">{t.regionLangText(market)}</span>
            </span>
            <label className="sr-only" htmlFor="passport-market">
              {t.regionLang}
            </label>
            <select
              id="passport-market"
              value={market.code}
              onChange={(e) => setMarket(e.target.value as MarketCode)}
              className="h-10 rounded-full border border-[#cdbdb2] bg-white px-4 text-[14px] text-ink-soft"
            >
              {marketOrder.map((m) => (
                <option key={m} value={m}>
                  {markets[m].nativeLabel} · {markets[m].currency}
                </option>
              ))}
            </select>
          </li>
        </ul>
      </div>

      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.addressBook}</h2>
        <div className="mt-5 flex items-start gap-4 rounded-[16px] border border-[#dcc9bd] bg-cream px-5 py-4 md:px-6">
          <Icon.pin className="mt-1 size-7 shrink-0 text-button-dark" />
          <div className="flex-1 text-[15px] text-text-2">
            <p className="flex items-center gap-2 text-[17px] text-heading">
              {t.shippingAddresses} <span className="rounded-full bg-[#eadfd7] px-2 py-0.5 text-[11px] text-button-dark">{t.defaultAddr}</span>
            </p>
            {profile.address ? (
              <p className="mt-1">
                {profile.address.firstName} {profile.address.lastName} · {profile.address.street}, {profile.address.apt}, {profile.address.city}, {profile.address.region} {profile.address.postal} · United States
              </p>
            ) : (
              <p className="mt-1">{t.noAddress}</p>
            )}
          </div>
        </div>
      </div>

      <Modal open={Boolean(setting)} onClose={() => setSetting(null)} title={setting ?? ""}>
        <p className="mt-3 text-[15px] text-text-2">{t.demoSetting}</p>
        <dl className="mt-5 space-y-2 rounded-[12px] bg-white p-4 text-[14px]">
          <div className="flex justify-between gap-4">
            <dt className="text-text-2">{tr("Name")}</dt>
            <dd className="text-heading">{profile.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text-2">{tr("Email")}</dt>
            <dd className="text-heading">{profile.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text-2">{tr("Phone")}</dt>
            <dd className="text-heading">{profile.phone ?? "—"}</dd>
          </div>
        </dl>
        <button type="button" onClick={() => setSetting(null)} className="pill mt-6 w-full bg-button-dark text-white">
          OK
        </button>
      </Modal>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[clamp(5px,0.85vw,8px)] tracking-[0.18em] text-[#a2806f]">{k}</dt>
      <dd className="mt-1 truncate tracking-[0.06em]">{v}</dd>
    </div>
  );
}

/* ───────────────────────── My Devices ───────────────────────── */

const SERIAL = /^RU\d{3}-\d{5}$/i;

function Devices() {
  const { market, devices, orders, registerDevice } = useStore();
  const t = commerceCopy(market).passport;
  const { t: tr } = useT();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Device | null>(null);
  const [extra, setExtra] = useState<Record<string, number>>({});

  // Orders with a device kit that isn't registered yet — offered in the registration form
  const pending = useMemo(
    () =>
      orders.filter(
        (o) => o.lines.some((l) => l.includesDevice) && !devices.some((d) => d.orderNumber === o.number),
      ),
    [orders, devices],
  );

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("register")) setOpen(true);
  }, []);

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.registered}</h2>
        <div className="mt-5 space-y-8">
          {devices.length === 0 && (
            <p className="rounded-[16px] border border-dashed border-[#cdb6a8] bg-cream px-6 py-8 text-center text-[15px] text-text-2">{t.noDevices}</p>
          )}
          {devices.map((d) => {
            const active = new Date(d.warrantyUntil) >= new Date();
            return (
              <article key={d.serial} className="space-y-4">
                <div className="grid gap-6 sm:grid-cols-[minmax(0,419px)_1fr] sm:items-center">
                  <div className="relative aspect-[419/234] overflow-hidden rounded-[16px] bg-[#ead7cb]">
                    <Image src={d.image} alt={tr(d.name)} fill sizes="419px" className="object-cover transition-transform duration-700 ease-[var(--ease-premium)] hover:scale-[1.04]" />
                  </div>
                  <div>
                    <h3 className="border-b border-[#cdb6a8] pb-2 text-[22px] font-medium text-heading">{tr(d.name)}</h3>
                    <p className="mt-3 text-[13px] text-text-2">{t.productId}</p>
                    <p className="text-[22px] font-semibold tracking-[0.02em] text-heading">{d.serial}</p>
                    <p className="mt-1 text-[13px] text-text-2">
                      {t.purchased} {formatDate(d.purchasedAt, market)}
                      {d.demo && <span className="ml-2 rounded-full bg-[#eadfd7] px-2 py-0.5 text-[11px]">{t.newOrder}</span>}
                    </p>
                    <div className="mt-2">
                      <StatusPill tone={active ? "ok" : "info"}>{active ? t.warrantyActive : t.warrantyExpired}</StatusPill>
                    </div>
                    <button type="button" onClick={() => setDetail(d)} className="mt-4 inline-flex items-center gap-2 rounded-[6px] bg-[#5a3d2e] px-4 py-2 text-[13px] text-white hover:bg-heading">
                      {t.deviceDetails} <Icon.arrow className="size-4" />
                    </button>
                  </div>
                </div>
                <div className="relative flex flex-wrap items-center gap-x-8 gap-y-3 overflow-hidden rounded-[16px] bg-cream px-6 py-5">
                  <div className="flex items-center gap-3">
                    <Icon.shield className="size-8 text-button-dark" />
                    <span className="max-w-[110px] text-[16px] leading-tight text-heading">{t.warrantyInfo}</span>
                  </div>
                  <span className="hidden h-12 w-px bg-[#d9c8bc] sm:block" aria-hidden />
                  <div>
                    <p className="text-[13px] text-text-2">{t.validUntil}</p>
                    <p className="text-[22px] text-heading">{formatDate(d.warrantyUntil, market, { year: "numeric", month: "2-digit", day: "2-digit" })}</p>
                    <p className="text-[11px] text-muted">{t.yearsFrom}</p>
                  </div>
                  <Link href="/support/warranty" className="ml-auto inline-flex items-center gap-1 self-end text-[13px] text-heading hover:underline md:mr-[130px]">
                    {t.warrantyDetails} <Icon.arrow className="size-4" />
                  </Link>
                  {active && (
                    <Image src={asset("/images/passport/warranty-badge.png")} alt="" width={104} height={104} className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 opacity-90 md:block" />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.routine}</h2>
            <p className="mt-1 text-[15px] text-text-2">{t.routineSub}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              const k = devices[0]?.serial;
              if (!k) return;
              setExtra((e) => ({ ...e, [k]: (e[k] ?? 0) + 1 }));
              toast(t.logged);
            }}
            className="shrink-0 rounded-full border border-[#b9a08f] px-4 py-1.5 text-[13px] text-button-dark hover:bg-[#f9efe9]"
          >
            {t.logSession}
          </button>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {(devices[0]?.routine ?? []).map((r, i) => {
            const done = Math.min(r.goal, r.done + (i === 0 ? extra[devices[0].serial] ?? 0 : 0));
            return (
              <li key={r.label}>
                <Stamp label={t.routineLabel} title={tr(r.label).toUpperCase()} count={`${String(done).padStart(2, "0")} / ${r.goal}`} filled />
              </li>
            );
          })}
          <li>
            <Stamp label={t.nextStamp} title={tr("RUBA ROUTINE")} count="✦" />
          </li>
        </ul>
      </div>

      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.service}</h2>
        <p className="mt-1 text-[15px] text-text-2">{t.serviceSub}</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {t.serviceRows.map(([title, sub, href], i) => {
            const I = [Icon.wrench, Icon.doc, Icon.headset][i];
            return (
              <li key={title}>
                <Link href={href} className="group flex h-full flex-col rounded-[16px] border border-[#dcc9bd] bg-cream p-5 transition-shadow hover:shadow-[0_8px_24px_rgb(60_48_44/0.1)]">
                  <I className="size-7 text-button-dark" />
                  <span className="mt-6 text-[17px] text-heading">{title}</span>
                  <span className="mt-1 flex items-end justify-between gap-2 text-[12px] text-text-2">
                    {sub}
                    <Icon.arrow className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex overflow-hidden rounded-[16px] bg-[linear-gradient(90deg,#9a7766,#6f4c3c)] text-left text-white"
          >
            <span className="relative w-[38%] shrink-0">
              <Image src={asset("/images/passport/device-starter.png")} alt="" fill sizes="160px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            <span className="p-5">
              <span className="block text-[19px] font-medium">{t.registerTitle}</span>
              <span className="mt-1 block text-[12px] text-white/85">{t.registerText}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold">
                {t.registerNow} <Icon.arrow className="size-4" />
              </span>
            </span>
          </button>
          <Link href="/support/how-to-use" className="group flex overflow-hidden rounded-[16px] bg-cream text-left">
            <span className="relative w-[38%] shrink-0">
              <Image src={asset("/images/pdp/intro-device.png")} alt="" fill sizes="160px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            <span className="p-5">
              <span className="block text-[19px] font-medium text-heading">{t.guideTitle}</span>
              <span className="mt-1 block text-[12px] text-text-2">{t.guideText}</span>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#5a3d2e] px-3 py-1 text-[11px] text-white">
                {t.guideCta} <Icon.arrow className="size-3.5" />
              </span>
            </span>
          </Link>
        </div>
      </div>

      <RegisterModal
        open={open}
        onClose={() => setOpen(false)}
        pending={pending}
        onRegister={(d) => {
          registerDevice(d);
          setOpen(false);
          toast(t.regDone(d.serial));
        }}
      />

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.name ?? ""}>
        {detail && (
          <dl className="mt-4 space-y-2 rounded-[12px] bg-white p-4 text-[14px]">
            {[
              [t.productId, detail.serial],
              [t.purchased, formatDate(detail.purchasedAt, market)],
              [t.validUntil, formatDate(detail.warrantyUntil, market)],
              ["Order", detail.orderNumber ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-text-2">{k}</dt>
                <dd className="text-heading">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link href="/support/warranty" className="pill border border-heading text-[14px] text-heading">
            {t.serviceRows[0][0]}
          </Link>
          <button type="button" onClick={() => setDetail(null)} className="pill bg-button-dark text-[14px] text-white">
            OK
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Stamp({ label, title, count, filled }: { label: string; title: string; count: string; filled?: boolean }) {
  return (
    <div
      className={`mx-auto flex aspect-[250/160] w-full max-w-[250px] flex-col items-center justify-center rounded-[50%] border-2 p-3 text-center font-serif ${
        filled ? "border-[#b07a5e] bg-[#f7ebe3] text-[#8b5a43]" : "border-dashed border-[#c7a996] text-[#a07c69]"
      }`}
    >
      <span className="text-[11px] tracking-[0.18em]">{label}</span>
      <span className="my-1 w-[80%] border-y border-current/40 py-1 text-[20px] tracking-[0.04em]">{title}</span>
      <span className="text-[18px]">{count}</span>
    </div>
  );
}

function RegisterModal({
  open,
  onClose,
  pending,
  onRegister,
}: {
  open: boolean;
  onClose: () => void;
  pending: Order[];
  onRegister: (d: { serial: string; name: string; image: string; purchasedAt: string; orderNumber?: string }) => void;
}) {
  const { market } = useStore();
  const t = commerceCopy(market).passport;
  const [serial, setSerial] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [err, setErr] = useState(false);
  const close = useCallback(() => {
    setErr(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const fromUrl = new URLSearchParams(window.location.search).get("register");
    const o = pending.find((p) => p.number === fromUrl) ?? pending[0];
    setOrderNo(o?.number ?? "");
    if (o) setDate(o.placedAt.slice(0, 10));
    setSerial(`RU${String(200 + Math.floor(Math.random() * 99))}-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`);
  }, [open, pending]);

  const order = pending.find((p) => p.number === orderNo);
  const kitName = order ? `RUBA ${order.lines.find((l) => l.includesDevice)?.name ?? "Device"}` : "RUBA Device";

  return (
    <Modal open={open} onClose={close} title={t.regModalTitle}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!SERIAL.test(serial.trim())) {
            setErr(true);
            return;
          }
          onRegister({
            serial: serial.trim().toUpperCase(),
            name: kitName,
            image: asset("/images/passport/device-starter.png"),
            purchasedAt: date,
            orderNumber: order?.number,
          });
          setSerial("");
        }}
        className="mt-3 space-y-4"
      >
        <p className="text-[14px] text-text-2">{t.regModalText}</p>
        {pending.length > 0 && (
          <div>
            <label htmlFor="reg-order" className="text-[13px] text-text-2">
              {t.fromOrder}
            </label>
            <select id="reg-order" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} className={inputCls()}>
              {pending.map((o) => (
                <option key={o.number} value={o.number}>
                  #{o.number} · {o.lines.map((l) => l.name).join(", ")}
                </option>
              ))}
              <option value="">—</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor="reg-serial" className="text-[13px] text-text-2">
            {t.serial}
          </label>
          <input
            id="reg-serial"
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            aria-invalid={err}
            aria-describedby={err ? "reg-err" : undefined}
            className={`${inputCls(err)} uppercase tracking-[0.06em]`}
          />
          {err && (
            <p id="reg-err" className="mt-1 text-[12px] text-[#b4533c]">
              {t.regErr}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="reg-date" className="text-[13px] text-text-2">
            {t.purchaseDate}
          </label>
          <input id="reg-date" type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className={inputCls()} />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" onClick={close} className="pill border border-heading text-[15px] text-heading">
            {t.regCancel}
          </button>
          <button type="submit" className="pill bg-button-dark text-[15px] text-white">
            {t.regSubmit}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ───────────────────────── My Orders ───────────────────────── */

function Orders() {
  const { market, orders } = useStore();
  const c = commerceCopy(market);
  const t = c.passport;
  const [filter, setFilter] = useState<"all" | "refill" | "devices">("all");
  const list = orders.filter((o) =>
    filter === "all" ? true : filter === "refill" ? o.lines.some((l) => !l.includesDevice) : o.lines.some((l) => l.includesDevice),
  );

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.ordersTitle}</h2>
        <p className="mt-1 text-[15px] text-text-2">{t.ordersSub}</p>
        <div role="tablist" aria-label={t.ordersTitle} className="mt-5 flex flex-wrap gap-3">
          {(["all", "refill", "devices"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={filter === k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-5 py-1.5 text-[14px] transition-colors ${
                filter === k ? "bg-[linear-gradient(180deg,#b48d75,#8c6047)] text-white" : "border border-[#b9a08f] text-button-dark hover:bg-[#f9efe9]"
              }`}
            >
              {t.filters[k]}
            </button>
          ))}
        </div>
        <ul className="mt-6 divide-y divide-[#e3d2c7] rounded-[20px] bg-cream px-5 md:px-6">
          {list.length === 0 && <li className="py-10 text-center text-text-2">{t.noOrders}</li>}
          {list.map((o) => (
            <OrderRow key={o.number} o={o} />
          ))}
        </ul>
      </div>
      <Link href="/shop?tab=refill" className="group relative block overflow-hidden rounded-[20px]">
        <Image src={asset("/images/passport/refill-banner.png")} alt="" width={832} height={260} className="h-[200px] w-full object-cover object-right transition-transform duration-700 group-hover:scale-[1.02] md:h-auto" />
        <span className="absolute inset-y-0 left-0 flex flex-col justify-center px-6 text-white md:px-10">
          <span className="font-display text-[28px] font-semibold md:text-[40px]">{t.refillTitle}</span>
          <span className="mt-1 text-[14px] md:text-[16px]">{t.refillText}</span>
          <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-white px-5 py-1.5 text-[14px]">
            {t.viewMore} <Icon.arrow className="size-4" />
          </span>
        </span>
      </Link>
    </div>
  );
}

function OrderRow({ o }: { o: Order }) {
  const { market } = useStore();
  const c = commerceCopy(market);
  const t = c.passport;
  const qty = o.lines.reduce((n, l) => n + l.qty, 0);
  const first = o.lines[0];
  const placed = new Date(o.placedAt);
  return (
    <li className="flex gap-4 py-5 md:gap-6">
      <div className="relative size-[96px] shrink-0 overflow-hidden rounded-[10px] bg-[#efe4dc] md:size-[130px]">
        <Image src={first.image} alt="" fill sizes="130px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[15px] font-medium text-heading">
            {formatDate(placed, markets[o.market], { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" })}
            {o.demo && <span className="ml-2 rounded-full bg-[#f3dcc0] px-2 py-0.5 text-[11px] text-[#7a5326]">{t.newOrder}</span>}
          </p>
          <Link href={`/order-details?no=${o.number}`} className="inline-flex shrink-0 items-center gap-1 text-[13px] text-heading underline underline-offset-4 hover:no-underline">
            {t.viewDetails} <Icon.arrow className="size-4" />
          </Link>
        </div>
        <p className="mt-1 truncate text-[19px] text-heading md:text-[21px]">
          {first.name}
          {o.lines.length > 1 ? ` +${o.lines.length - 1}` : ""}
        </p>
        <p className="text-[13px] text-text-2">#{o.number}</p>
        <p className="text-[13px] text-text-2">{t.items(qty)}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-1">
          <p className="text-[18px] font-semibold text-heading">{formatMoney(o.total, o.currency)}</p>
          <StatusPill tone={o.status === "Delivered" ? "ok" : o.status === "Shipped" ? "warn" : "info"}>{c.details.statusText[o.status]}</StatusPill>
        </div>
      </div>
    </li>
  );
}

/* ───────────────────────── Member Benefits ───────────────────────── */

function Benefits({ goOrders }: { goOrders: () => void }) {
  const { market, benefitUses, redeemBenefit, setPromoCode } = useStore();
  const t = commerceCopy(market).passport;
  const { t: tr } = useT();
  const now = new Date();
  const thisMonth = benefitUses.filter((u) => {
    const d = new Date(`${u.date}T12:00:00`);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
  const progress = Math.min(thisMonth, BENEFITS_FOR_NEXT_TIER);
  const usedIds = new Set(benefitUses.filter((u) => u.demo).map((u) => u.id));

  const claim = (b: Benefit) => {
    const today = new Date().toISOString().slice(0, 10);
    if (b.id === "coupon10") {
      setPromoCode("PLUS10");
      toast(t.couponReady, { href: "/cart", cta: market.code === "tw" ? "查看購物車" : "View cart" });
      return;
    }
    if (b.id === "freeship") {
      toast(t.shipReady);
      return;
    }
    redeemBenefit({ id: b.id, label: `${b.title} ${b.subtitle}`, date: today });
    toast(t.claimed(`${tr(b.title)} ${tr(b.subtitle)}`));
  };

  return (
    <div className="space-y-12">
      <div className="rounded-[20px] bg-[linear-gradient(135deg,#f1ddd0,#fbf1ea)] p-6 shadow-[0_6px_24px_rgb(87_56_40/0.08)] md:p-8">
        <p className="text-[16px] text-text-2">{t.tierTitle}</p>
        <p className="font-display mt-1 text-[40px] font-medium text-[#8b5a43]">Plus</p>
        <div className="mt-4 flex items-center justify-between text-[14px] text-heading">
          <span>{t.monthBenefits}</span>
          <span>
            {progress} / {BENEFITS_FOR_NEXT_TIER}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={BENEFITS_FOR_NEXT_TIER} aria-valuenow={progress}>
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#c5a58f,#8c6047)] transition-[width] duration-700 ease-[var(--ease-premium)]" style={{ width: `${(progress / BENEFITS_FOR_NEXT_TIER) * 100}%` }} />
        </div>
        <p className="mt-2 text-[12px] text-text-2">{progress >= BENEFITS_FOR_NEXT_TIER ? "Pro ✓" : t.toUnlock(BENEFITS_FOR_NEXT_TIER - progress)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#dcc3b4] pt-4 text-[13px] text-text-2">
          <span className="rounded-full bg-[#b99785] px-3 py-0.5 text-[11px] text-white">{t.nextTier}</span>
          <span className="text-[20px] text-heading">Pro</span>
          <span>{t.reachPro}</span>
          <details className="group ml-auto">
            <summary className="cursor-pointer list-none text-heading hover:underline">{t.viewTiers} →</summary>
            <div className="mt-3 grid gap-3 text-[13px] sm:grid-cols-2">
              {(["Plus", "Pro"] as const).map((k) => (
                <div key={k} className="rounded-[12px] bg-white/70 p-3">
                  <p className="font-semibold text-heading">{k}</p>
                  <ul className="mt-1 list-disc pl-4">
                    {tierInfo[k].perks.map((p) => (
                      <li key={p}>{tr(p)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between">
          <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.available}</h2>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {benefits.map((b) => {
            const used = usedIds.has(b.id);
            return (
              <li key={b.id} className="flex flex-col rounded-[16px] bg-cream p-3 transition-shadow hover:shadow-[0_8px_24px_rgb(60_48_44/0.1)]">
                <Image src={b.image} alt="" width={190} height={117} className="mx-auto h-auto w-full max-w-[190px]" />
                <p className="mt-2 text-[17px] font-semibold text-heading">{tr(b.title)}</p>
                <p className="text-[14px] text-heading">{tr(b.subtitle)}</p>
                <p className="mt-1 flex-1 text-[11.5px] text-text-2">{tr(b.text)}</p>
                <button
                  type="button"
                  disabled={used}
                  onClick={() => claim(b)}
                  className="mt-3 inline-flex items-center gap-1 self-start text-[13px] font-medium text-heading hover:underline disabled:text-muted disabled:no-underline"
                >
                  {used ? t.alreadyUsed : tr(b.cta)} {!used && <Icon.arrow className="size-4" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <div className="flex items-end justify-between">
          <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.history}</h2>
          <button type="button" onClick={goOrders} className="text-[13px] text-heading hover:underline">
            {t.nav.orders} →
          </button>
        </div>
        {/* Timeline built from live data (Figma "Benefit Usage History" stair visual, without baked-in dates) */}
        <ol className="relative mt-5 space-y-4 rounded-[20px] bg-[linear-gradient(160deg,#f6e8de,#ead5c7)] p-5 md:p-8">
          {benefitUses.length === 0 ? (
            <li className="py-6 text-center text-[15px] text-text-2">{t.noHistory}</li>
          ) : (
            <span aria-hidden className="absolute bottom-10 left-[38px] top-10 w-px bg-[#c9a995] md:left-[54px]" />
          )}
          {benefitUses.map((u, i) => {
            const b = benefits.find((x) => x.id === u.id);
            return (
              <li key={`${u.id}-${u.date}-${i}`} className="relative flex items-center gap-4 animate-[ruba-fade_.5s_ease] md:gap-6">
                <span aria-hidden className="relative z-10 ml-[10px] size-3 shrink-0 rounded-full border-2 border-[#8c6047] bg-cream md:ml-[19px]" />
                <div className="flex flex-1 items-center gap-4 rounded-[16px] bg-cream/90 p-3 shadow-[0_4px_14px_rgb(87_56_40/0.08)]">
                  {b && <Image src={b.image} alt="" width={95} height={58} className="hidden h-auto w-[95px] sm:block" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-medium text-heading">{tr(u.label)}</p>
                    <p className="text-[13px] text-text-2">
                      {formatDate(u.date, market)}
                      {u.orderNumber && <span className="ml-2">#{u.orderNumber}</span>}
                    </p>
                  </div>
                  <StatusPill tone="ok">{t.used}</StatusPill>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
