"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { marketOrder, markets, type MarketCode } from "@/config/markets";
import { commerceCopy } from "@/content/commerce";
import { asset } from "@/lib/basePath";
import { useStore } from "@/lib/store";
import { DemoBadge, Icon, gradientBtn, inputCls } from "./ui";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Sign in — Figma Onboarding "05 Sign In — United States" (3872:47786) / "06 … Taiwan" / "07 … Singapore".
 * Universal demo sign-in: any well-formed test e-mail + any test password (4+ characters) opens that
 * e-mail's own demo Passport (created on first sign-in, restored afterwards). No sign-up or e-mail
 * verification is needed. The password never leaves this component: it is checked for length only,
 * cleared after submit and never stored, sent or logged.
 */
export function SignIn() {
  const { market, setMarket, signIn } = useStore();
  const t = commerceCopy(market).account;
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const finish = (address: string) => {
    setBusy(true);
    setTimeout(() => {
      signIn(address);
      setPassword("");
      if (next === "checkout") router.push("/checkout");
      else {
        window.scrollTo({ top: 0 });
        router.replace("/account#membership");
      }
    }, 450);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!EMAIL.test(email.trim())) errs.email = t.errEmail;
    if (password.length < 4) errs.password = t.errPassword;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.email ? "signin-email" : "signin-password")?.focus();
      return;
    }
    finish(email);
  };

  // Social buttons simulate the provider for the demo (no real OAuth).
  const social = market.code === "tw" ? (["line", "google", "apple"] as const) : (["google", "apple"] as const);

  return (
    <div className="container-site pb-24 pt-[110px] md:pb-[120px] md:pt-[140px]">
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-[14px] border border-dashed border-[#e3c9b9] px-4 py-2.5 text-[12px] text-text-2">
        <DemoBadge label={commerceCopy(market).demoBadge} />
        <span className="rounded-full bg-[#eadfd7] px-2.5 py-0.5">{market.label}</span>
        <span className="rounded-full bg-[#eadfd7] px-2.5 py-0.5">{market.languageLabel}</span>
        <span className="rounded-full bg-[#eadfd7] px-2.5 py-0.5">{market.currency}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-[50px]">
        <section aria-labelledby="signin-title" className="rounded-[24px] bg-cream p-6 shadow-[0_2px_20px_rgb(60_48_44/0.05)] md:p-10">
          <p className="text-[13px] font-medium tracking-[0.04em] text-point">{t.eyebrow}</p>
          <h1 id="signin-title" lang={market.contentLocale} className="font-display mt-3 text-[36px] font-medium leading-tight text-heading md:text-[48px]">
            {t.title}
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-text-2">{t.lead}</p>

          <form noValidate onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="signin-country" className="text-[14px] text-text-2">
                {t.country}
              </label>
              <select
                id="signin-country"
                value={market.code}
                onChange={(e) => setMarket(e.target.value as MarketCode)}
                className={`${inputCls()} pr-3`}
              >
                {marketOrder.map((c) => (
                  <option key={c} value={c}>
                    {markets[c].nativeLabel} · {markets[c].languageLabel} · {markets[c].currency}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="signin-email" className="text-[14px] text-text-2">
                {t.email}
              </label>
              <input
                id="signin-email"
                type="email"
                inputMode="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPh}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "signin-email-err" : undefined}
                className={inputCls(Boolean(errors.email))}
              />
              {errors.email && (
                <p id="signin-email-err" className="mt-1 text-[12px] text-[#b4533c]">
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="signin-password" className="text-[14px] text-text-2">
                {t.password}
              </label>
              <input
                id="signin-password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={`signin-demo-note${errors.password ? " signin-password-err" : ""}`}
                className={inputCls(Boolean(errors.password))}
              />
              {errors.password && (
                <p id="signin-password-err" className="mt-1 text-[12px] text-[#b4533c]">
                  {errors.password}
                </p>
              )}
            </div>
            <p id="signin-demo-note" className="rounded-[12px] bg-[#f6ece5] px-4 py-3 text-[12.5px] leading-[1.55] text-text-2 max-md:text-[13px]">
              {/* Phones: one point per paragraph (how to sign in · where data lives · password safety). Desktop: one block as before. */}
              <span className="max-md:hidden">{t.demoNote}</span>
              {t.demoNote.split(/(?<=[.。])\s*/).filter(Boolean).map((s, i) => (
                <span key={i} className={`block md:hidden ${i ? "mt-2" : ""}`}>
                  {s}
                </span>
              ))}
            </p>
            <button type="submit" disabled={busy} className={`pill h-[52px] w-full text-[16px] disabled:opacity-60 ${gradientBtn}`}>
              {busy ? t.signingIn : t.continue}
            </button>
          </form>

          <div className="my-5 flex items-center gap-4 text-[13px] text-muted" aria-hidden>
            <span className="h-px flex-1 bg-[#e3d2c7]" />
            {t.or}
            <span className="h-px flex-1 bg-[#e3d2c7]" />
          </div>
          <div className="space-y-3">
            {social.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => {
                  // Demo social sign-in — no Google / Apple / LINE account is contacted.
                  // Uses the typed e-mail when valid, otherwise a shared demo profile for that provider.
                  setErrors({});
                  finish(EMAIL.test(email.trim()) ? email : `${s}.demo@ruba.example`);
                }}
                className={`flex h-[50px] w-full items-center justify-center gap-2.5 rounded-full text-[15px] font-medium transition-colors disabled:opacity-60 ${
                  s === "apple"
                    ? "bg-black text-white hover:bg-black/85"
                    : s === "line"
                      ? "bg-[#06c755] text-white hover:brightness-105"
                      : "border border-[#cdbdb2] bg-white text-ink-soft hover:bg-ivory"
                }`}
              >
                <SocialMark kind={s} />
                {s === "google" ? t.google : s === "apple" ? t.apple : t.line}
              </button>
            ))}
          </div>
          <p className="mt-5 text-[12px] leading-[1.6] text-muted">{t.terms}</p>
          {next === "checkout" && (
            <Link href="/checkout" className="mt-4 inline-block text-[14px] text-text-2 underline underline-offset-4 hover:text-heading">
              {t.guest}
            </Link>
          )}
        </section>

        <aside className="self-start overflow-hidden rounded-[24px] bg-cream shadow-[0_2px_20px_rgb(60_48_44/0.05)]">
          <div className="relative aspect-[632/340]">
            <Image src={asset("/images/account/signin.png")} alt="Three models wearing RUBA patches, holding the charging case and a patch sachet" fill sizes="(min-width:1024px) 610px, 100vw" className="object-cover" />
          </div>
          <div className="p-6 md:p-9">
            <h2 className="text-[22px] font-medium text-heading">{t.why}</h2>
            <ul className="mt-4 space-y-3">
              {t.perks.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[16px] text-text-2">
                  <Icon.check className="mt-0.5 size-[18px] shrink-0 text-point" />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-muted">{t.newHere}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SocialMark({ kind }: { kind: "google" | "apple" | "line" }) {
  if (kind === "google")
    return (
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
    );
  if (kind === "apple")
    return (
      <svg width="16" height="18" viewBox="0 0 16 19" fill="currentColor" aria-hidden>
        <path d="M13.2 10.1c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3-.8C3.7 4.9 2.3 5.8 1.5 7.2c-1.6 2.8-.4 6.9 1.1 9.1.8 1.1 1.7 2.3 2.9 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.7-2.2c.9-1.3 1.2-2.5 1.2-2.6 0 0-2.3-.9-2.2-3.7zM11 3.3c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3z" />
      </svg>
    );
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.6 1.1-.5 6-3.5 8.2-6 1.5-1.7 2.2-3.3 2.2-5C22.4 6.6 17.9 3 12 3z" />
    </svg>
  );
}
