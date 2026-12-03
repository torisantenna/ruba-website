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
                  className={`flex h-[48px] min-w-0 items-center justify-center gap-[clamp(6px,2vw,12px)] whitespace-nowrap rounded-full border px-[clamp(8px,3vw,20px)] text-[clamp(12.5px,3.6vw,15px)] transition-colors sm:text-[clamp(12px,1.9vw,15px)] lg:justify-start lg:gap-3 lg:px-[30px] lg:text-[16px] ${
                    active
                      ? "border-transparent bg-[linear-gradient(180deg,#b48d75,#8c6047)] text-white"
                      : "border-[#b9a08f] text-button-dark hover:bg-[#f3e6dd]"
                  }`}
                >
                  <I className="size-[clamp(16px,4.6vw,20px)] shrink-0 lg:size-5" />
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

  return (
    <div className="space-y-12">
      {/* Digital passport card — Figma 3872:50522 (card 833.5 × 483, r 32.8, shadow 8 8 4 #dac4b8).
          The background art (waves, globe, postmark) is card-bg.png (852 × 502, shadow baked in); every
          element is placed at its Figma coordinate in container-query units of that 852-wide frame,
          so the card scales as one piece at every width. */}
      <div>
        <div className="relative mx-auto aspect-[852/502] w-full max-w-[852px] [container-type:inline-size] transition-transform duration-500 ease-[var(--ease-premium)] hover:-translate-y-1">
          <Image src={asset("/images/passport/card-bg.png")} alt="" fill sizes="(min-width:1024px) 852px, 100vw" className="object-cover" />
          <div className="absolute inset-0 text-[#3a2b23]">
            {/* RUBA logo 3872:50573 */}
            <svg aria-label="RUBA" role="img" viewBox="0 0 122 34" className="absolute left-[7.377cqw] top-[4.650cqw] h-auto w-[14.269cqw]" fill="#897261">
              <path d="M63.7664 0.0505484C67.8294 0.0718883 71.8966 0.021961 75.9577 0.0650558C78.8306 0.0955325 81.9931 0.970258 84.015 3.1166C86.3877 5.63553 87.0487 9.79028 85.3876 12.8589C84.8238 13.9083 84.2322 14.5873 83.3614 15.4003C84.1542 15.8652 84.6475 16.2215 85.3375 16.8326C88.8775 19.9686 88.9939 26.3863 85.8178 29.8165C81.8662 34.0841 75.4168 32.9647 70.1483 33.1151C70.0895 31.7413 70.0926 30.3655 70.1564 28.992C73.515 28.8772 78.2241 29.5848 81.2529 28.0058C82.3291 27.3836 83.1943 26.3971 83.484 25.1609C84.4141 21.1922 82.3935 19.0359 78.8646 18.0684C77.2023 17.7964 76.1236 17.8506 74.4384 17.856L70.1502 17.874C70.0833 16.4504 70.0988 15.2709 70.1502 13.8449L73.6741 13.8491C75.9936 13.8489 78.7811 13.9341 80.6371 12.2948C82.3619 10.7715 82.4504 7.53364 80.8525 5.8835C78.9011 3.87211 76.0623 4.15914 73.5286 4.13678C71.7586 4.12111 69.91 4.21601 68.1636 4.14124C68.1852 6.24463 68.1215 8.46925 68.1246 10.5977L68.1487 33.0945C66.7203 33.1338 65.2264 33.0969 63.7868 33.1053C63.7355 31.5501 63.767 29.8279 63.7683 28.2602L63.7565 20.8788C63.7435 13.9998 63.6909 6.91487 63.7664 0.0505484Z" />
              <path d="M0.0436459 0.0486184L6.76016 0.0479678C10.7513 0.0445423 14.8517 -0.196509 18.3424 2.07546C20.5539 3.51483 21.9965 5.71556 22.5581 8.28025C23.1414 10.8951 22.6511 13.6348 21.1972 15.8844C19.4106 18.6654 16.8456 19.6568 13.8038 20.3168C14.9035 21.9759 16.2925 23.8359 17.4526 25.4634C19.2302 27.9574 21.0323 30.6712 22.8907 33.0815C21.6059 33.1762 18.851 33.1359 17.5188 33.0876L5.97028 16.8015L5.99293 16.6814C6.23008 16.6514 6.61354 16.6931 6.87038 16.7014C8.25921 16.7461 9.65646 16.6459 11.0401 16.593C14.7144 16.4522 18.2763 14.8267 18.4444 10.6724C18.6426 5.77676 14.6068 4.14216 10.4211 4.1294C8.5028 4.11206 6.41067 4.19296 4.48181 4.13597C4.46337 5.00133 4.45105 5.87822 4.45575 6.74346C4.50353 15.5234 4.37239 24.3189 4.4711 33.0973C2.98009 33.1436 1.50198 33.0848 0.0159695 33.1169L0.00776935 11.2737L0.00658114 4.45932C0.00575183 3.03643 -0.0221659 1.45722 0.0436459 0.0486184Z" />
              <path d="M31.2543 0.0401528C32.6856 0.0481127 34.1169 0.0477471 35.5482 0.0390625C35.6485 1.9375 35.5943 4.19356 35.5917 6.11458L35.581 16.1813C35.579 19.5859 35.1095 25.0362 37.6842 27.646C40.9188 30.9247 47.4892 29.9454 48.9758 25.2604C50.0075 22.0092 49.5681 18.5845 49.6645 15.2253C49.7301 10.1622 49.5799 5.09492 49.6798 0.0439808C51.0925 0.075269 52.6077 0.0554778 54.0244 0.0524364C53.9533 1.05817 54.0145 2.84754 54.0164 3.91184L54.0126 15.4095C54.0124 17.0059 54.0059 18.7115 54.0278 20.2914C54.1294 27.583 50.3111 33.6986 42.4196 33.5809C36.7528 33.4963 32.9693 30.2902 31.6853 24.7509C31.1582 22.4771 31.2311 20.5663 31.2345 18.2622L31.2377 13.4261C31.2369 9.00882 31.1771 4.44698 31.2543 0.0401528Z" />
              <path d="M105.507 0.0590247C106.69 -0.0258393 108.762 -0.0182697 109.925 0.0757807C110.359 1.04865 110.847 2.73001 111.229 3.79421L114.523 13.1621C116.82 19.792 119.319 26.4509 121.568 33.0905C120.069 33.1364 118.373 33.0984 116.86 33.0979C116.517 32.1753 116.237 31.2004 115.909 30.2628L111.915 18.5263L109.62 11.7388C109.235 10.6109 108.594 8.90969 108.302 7.80478C108.14 7.30495 107.969 6.71257 107.724 6.25815C107.471 6.69573 106.708 9.03537 106.508 9.62261L104.398 15.7726C102.444 21.5263 100.291 27.3252 98.3862 33.0787C96.9498 33.1529 95.2231 33.1116 93.7656 33.1031C95.4861 28.4087 97.1633 23.6986 98.7965 18.9732L101.851 10.4151L104.301 3.44496C104.557 2.71153 105.201 0.646185 105.507 0.0590247Z" />
            </svg>
            {/* vertical divider 3872:50579 */}
            <span aria-hidden className="absolute left-[27.022cqw] top-[3.849cqw] h-[5.212cqw] w-[0.08cqw] bg-[#a88c77]" />
            <p className="font-display absolute left-[30.630cqw] top-[4.008cqw] whitespace-nowrap text-[1.924cqw] font-medium leading-normal tracking-[0.192cqw]">{t.card.brand}</p>
            <p className="absolute left-[30.711cqw] top-[7.216cqw] whitespace-nowrap text-[1.283cqw] leading-normal tracking-[0.539cqw] text-[#897261]">{t.card.sub}</p>
            <p className="absolute left-[70.161cqw] top-[4.730cqw] whitespace-nowrap text-[1.283cqw] leading-normal tracking-[0.411cqw] text-[#897261]">{t.card.journey}</p>
            {/* model photo 3872:50578 — the same Figma portrait for every member */}
            <div className="absolute left-[4.410cqw] top-[13.230cqw] h-[29.347cqw] w-[22.692cqw] overflow-hidden rounded-[1.924cqw] bg-[#e9cbbc]">
              <Image src={profile.portrait ?? asset("/images/passport/portrait.png")} alt="" fill sizes="194px" className="object-cover" />
            </div>
            {/* RUBA PASSPORT postmark — Figma image 4128 (3872:50602), 168 × 155 at (649.7, 125.0); 2× PNG with transparency */}
            <Image src={asset("/images/passport/stamp.png")} alt="" width={337} height={311} sizes="168px" className="pointer-events-none absolute left-[76.256cqw] top-[14.672cqw] h-auto w-[19.718cqw]" />
            {/* labels (DM Sans 10.93 / tracking 2.62, #897261) and values (Plus Jakarta Medium 16.40 / 1.64, #3a2b23) */}
            {[
              [t.card.name, 31.031, 14.673],
              [t.card.tier, 31.031, 23.815],
              [t.card.since, 31.031, 33.596],
              [t.card.id, 57.251, 14.673],
              [t.card.region, 57.251, 23.815],
              [t.card.valid, 57.251, 33.596],
            ].map(([label, x, y]) => (
              <p key={label as string} style={{ left: `${x}cqw`, top: `${y}cqw` }} className="absolute whitespace-nowrap text-[1.283cqw] leading-normal tracking-[0.308cqw] text-[#897261]">
                {label}
              </p>
            ))}
            {/* MEMBER NAME = the signed-in email, verbatim; up to two lines within its column, above the first rule */}
            <p
              title={profile.email}
              className="font-display absolute left-[31.031cqw] top-[17.400cqw] line-clamp-2 w-[24.6cqw] break-all text-[1.526cqw] font-medium leading-[1.25] tracking-[0.06cqw]"
            >
              {profile.email}
            </p>
            <p className="font-display absolute left-[57.251cqw] top-[17.400cqw] whitespace-nowrap text-[1.924cqw] font-medium leading-normal tracking-[0.192cqw]">{FIGMA_CARD.memberId}</p>
            <p className="font-display absolute left-[57.251cqw] top-[27.022cqw] whitespace-nowrap text-[1.924cqw] font-medium leading-normal tracking-[0.192cqw]">
              {tr(FIGMA_CARD.region)}
            </p>
            <p className="font-display absolute left-[31.031cqw] top-[36.323cqw] whitespace-nowrap text-[1.924cqw] font-medium leading-normal tracking-[0.192cqw]">{FIGMA_CARD.since}</p>
            <p className="font-display absolute left-[57.251cqw] top-[36.323cqw] whitespace-nowrap text-[1.924cqw] font-medium leading-normal tracking-[0.192cqw]">{FIGMA_CARD.valid}</p>
            {/* tier badge 3872:50593 */}
            <span className="absolute left-[31.031cqw] top-[26.540cqw] flex h-[3.288cqw] items-center gap-[0.802cqw] rounded-full bg-[#b69d83] px-[2.406cqw]">
              <span className="font-display whitespace-nowrap text-[1.408cqw] font-medium leading-normal tracking-[0.141cqw] text-[#f5f2ed]">{tr("PREMIUM MEMBER")}</span>
              <svg aria-hidden viewBox="0 0 15 15" className="size-[1.761cqw]" fill="none">
                <path d="M3.125 13.75H11.875M1.25 3.75L4.375 6.875L7.5 1.875L10.625 6.875L13.75 3.75L11.875 11.875H3.125L1.25 3.75Z" strokeWidth="0.9375" strokeLinecap="round" strokeLinejoin="round" stroke="#F5F2ED" />
              </svg>
            </span>
            {/* row rules 3872:50580–82 */}
            {[21.891, 31.673, 40.893].map((y) => (
              <span key={y} aria-hidden style={{ top: `${y}cqw` }} className="absolute left-[30.711cqw] h-[0.08cqw] w-[44.342cqw] bg-[#a88c77]/80" />
            ))}
            {/* passport code 3872:50525 */}
            <p aria-hidden className="absolute left-[4.491cqw] top-[48.591cqw] whitespace-nowrap text-[2.085cqw] leading-normal tracking-[0.401cqw] text-[#897261]">
              {FIGMA_CARD.mrz[0]}
              <br />
              {FIGMA_CARD.mrz[1]}
            </p>
            {/* barcode 3872:50526 */}
            <svg aria-hidden viewBox="0 0 182 32" className="absolute left-[72.005cqw] top-[49.393cqw] h-auto w-[21.249cqw]" fill="#897261">
              {BARCODE.map(([x, w, h]) => (
                <rect key={x} x={x} y={0} width={w} height={h} />
              ))}
            </svg>
          </div>
        </div>
        <p className="mx-auto mt-3 max-w-[852px] text-right text-[14px] text-muted">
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

/**
 * Demo Passport card: every member sees the Figma card (3872:50522) exactly as designed. Only MEMBER NAME
 * follows the signed-in account (its email); these display values are the Figma ones for everyone.
 * Account data (orders, devices, addresses, benefit uses, settings) stays per user and is untouched.
 */
const FIGMA_CARD = {
  memberId: "RUBA20250115",
  region: "UNITED STATES",
  since: "15 JAN 2025",
  valid: "15 JAN 2026",
  mrz: ["P<RUBA<<EMILY<CARTER<<<<<<<<<<<<<<<<<<<<", "RUBA20250115USA250115F260115<<<<<<<<<<<<"],
} as const;

/** Barcode bars from Figma 3872:50526 — [x, width, height] in its 182 × 32 viewBox. */
const BARCODE: [number, number, number][] = [[0,1.81493,30.8328],[3.32812,1.08896,31.4257],[6.23047,3.02489,31.4257],[10.1953,1.21,30.8328],[14.6719,2.2989,31.4257],[18.4844,1.4519,31.4257],[21.75,2.9039,30.8328],[25.5898,1.21,31.4257],[30.0664,1.5125,31.4257],[33.0938,1.9964,30.8328],[36.9062,1.0285,31.4257],[38.8672,2.2989,31.4257],[44.4375,4.2348,30.8328],[50.1836,1.4519,31.4257],[53.4492,2.6619,31.4257],[57.0508,1.2099,30.8328],[61.5273,3.0854,31.4257],[66.125,1.8754,31.4257],[69.8164,4.7188,30.8328],[75.4688,1.3309,31.4257],[80.0703,2.5409,31.4257],[84.1211,3.4484,30.8328],[89.3867,1.2705,31.4257],[91.5938,1.8754,31.4257],[96.7383,1.3914,30.8328],[99.6406,2.4804,31.4257],[103.934,3.266,31.4257],[108.141,1.331,30.8328],[112.738,0.908,31.4257],[115.156,2.178,31.4257],[119.152,1.573,30.8328],[121.66,2.42,31.4257],[127.352,1.512,31.4257],[130.371,3.025,30.8328],[135.211,4.537,31.4257],[140.688,1.27,31.4257],[145.227,2.722,30.8328],[149.461,1.815,31.4257],[153.09,1.089,31.4257],[155.117,3.025,30.8328],[161.406,1.21,31.4257],[164.133,2.299,31.4257],[168.246,1.452,30.8328],[170.633,2.904,31.4257],[176.805,1.21,31.4257],[179.527,1.513,30.8328]];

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
            <Stamp label={t.nextStamp} title={tr("RUBA ROUTINE")} count="" />
          </li>
        </ul>
      </div>

      <div>
        <h2 className="text-[26px] font-semibold text-heading md:text-[28px]">{t.service}</h2>
        <p className="mt-1 text-[15px] text-text-2">{t.serviceSub}</p>
        <ul className="trio trio-link mt-5 grid gap-4 sm:grid-cols-3">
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
        {/* Figma: cards 402.9 wide, 24.2 apart (x 498 → 925.1); equal columns that may shrink below their content */}
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[repeat(2,minmax(0,1fr))]">
          {/* Figma 3872:50811 — 402.9 × 130, r16, 111.7° #916559 33.9% → #674439; image slot 152.65 × 130 r16; text at x 176.6 / y 17 */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex min-h-[130px] overflow-hidden rounded-[16px] bg-[linear-gradient(111.74deg,#916559_33.879%,#674439_100.02%)] min-w-0 text-left"
          >
            <span className="relative w-[37.89%] shrink-0 overflow-hidden rounded-[16px]">
              <Image src={asset("/images/passport/register-cradle.png")} alt="" fill sizes="153px" className="object-cover" />
            </span>
            <span className="flex min-w-0 flex-col gap-[8px] pb-3 pl-[24px] pr-4 pt-[17px]">
              <span className="flex flex-col gap-[4px] text-[#f9f3ed]">
                <span className="text-[20px] font-medium leading-[26px]">{t.registerTitle}</span>
                <span className="max-w-[150px] text-[12px] leading-[16px]">{t.registerText}</span>
              </span>
              <span className="inline-flex items-center gap-[8px] text-[12px] font-medium leading-[16px] text-white">
                {t.registerNow} <svg aria-hidden viewBox="0 0 16 11" fill="none" className="h-[10.66px] w-[16px]"><path d="M0.5 5.33h14.5M10.17 0.5l4.83 4.83-4.83 4.83" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </span>
          </button>
          {/* Figma 3872:50800 — #fff4ed, r16; text #281a13 at x 176.6 / y 17, gap 12; CTA #573828 r8, px20 py5, 10px */}
          <Link href="/support/how-to-use" className="flex min-h-[130px] overflow-hidden rounded-[16px] bg-[#fff4ed] min-w-0 text-left">
            <span className="relative w-[37.89%] shrink-0 overflow-hidden rounded-[16px]">
              <Image src={asset("/images/passport/device-guide.png")} alt="" fill sizes="153px" className="object-cover" />
            </span>
            <span className="flex min-w-0 flex-col items-start gap-[12px] pb-3 pl-[24px] pr-4 pt-[17px]">
              <span className="flex flex-col gap-[4px] text-[#281a13]">
                <span className="text-[20px] font-medium leading-[26px]">{t.guideTitle}</span>
                <span className="max-w-[150px] text-[12px] leading-[16px]">{t.guideText}</span>
              </span>
              <span className="inline-flex items-center gap-[8px] rounded-[8px] bg-[#573828] px-[20px] py-[5px] text-[10px] leading-[13px] text-white">
                {t.guideCta} <svg aria-hidden viewBox="0 0 16 11" fill="none" className="h-[8px] w-[12px]"><path d="M0.5 5.33h14.5M10.17 0.5l4.83 4.83-4.83 4.83" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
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

/**
 * Routine stamps — as the Figma stamp art: filled = double copper oval, small-caps label, rules above and
 * below the serif title, side dots, serif count; next = dashed oval, outline sparkle, "Next Stamp", label.
 * Drawn in SVG + container units so lines stay crisp and the whole stamp scales as one piece.
 */
function Stamp({ label, title, count, filled }: { label: string; title: string; count: string; filled?: boolean }) {
  if (!filled) {
    return (
      <div className="relative mx-auto aspect-[500/320] w-full max-w-[250px] [container-type:inline-size]">
        <svg aria-hidden viewBox="0 0 500 320" className="absolute inset-0 size-full" fill="none">
          <ellipse cx="250" cy="160" rx="246" ry="154" stroke="#8a7466" strokeWidth="2.5" strokeDasharray="18 12" />
          <path d="M246 62c2 12 6 16 18 18-12 2-16 6-18 18-2-12-6-16-18-18 12-2 16-6 18-18z" stroke="#8a7466" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
        <div className="absolute inset-x-0 top-[36%] flex flex-col items-center text-center leading-tight">
          <span className="text-[7.2cqw] text-[#2f2520]">{label}</span>
          <span className="mt-[2cqw] text-[10cqw] tracking-[0.02em] text-[#8a7466]">{title}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="relative mx-auto aspect-[500/320] w-full max-w-[250px] font-serif text-[#8b5a3e] [container-type:inline-size]">
      <svg aria-hidden viewBox="0 0 500 320" className="absolute inset-0 size-full" fill="none">
        <defs>
          <linearGradient id="stamp-copper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c99f86" />
            <stop offset="1" stopColor="#a8714f" />
          </linearGradient>
        </defs>
        <ellipse cx="250" cy="160" rx="244" ry="152" fill="#fff" stroke="url(#stamp-copper)" strokeWidth="5" />
        <ellipse cx="250" cy="160" rx="232" ry="141" stroke="url(#stamp-copper)" strokeWidth="1.6" />
        <line x1="84" y1="108" x2="416" y2="108" stroke="#c39a82" strokeWidth="1.6" />
        <line x1="84" y1="206" x2="416" y2="206" stroke="#c39a82" strokeWidth="1.6" />
        <circle cx="62" cy="159" r="4.5" fill="#b3826a" />
        <circle cx="438" cy="159" r="4.5" fill="#b3826a" />
      </svg>
      <span className="absolute inset-x-0 top-[17%] text-center text-[4.6cqw] tracking-[0.16em] text-[#a77a62]">{label}</span>
      <span className="absolute inset-x-[16%] top-[38%] truncate text-center text-[9.6cqw] font-semibold leading-tight tracking-[0.03em]">{title}</span>
      <span className="absolute inset-x-0 top-[69%] text-center text-[8cqw] font-semibold leading-tight">{count}</span>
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
