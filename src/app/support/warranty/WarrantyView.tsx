"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { warranty as wContent } from "@/content/support";
import { site } from "@/config/site";
import { SectionHead } from "@/components/support/SupportHeader";
import { Troubleshooter } from "./Troubleshooter";
import { useT } from "@/i18n";

function ToConfirm() {
  const { t } = useT();
  return <span className="ml-2 inline-block shrink-0 whitespace-nowrap rounded-full border border-dashed border-muted px-2 py-0.5 align-middle text-[11px] font-normal leading-normal text-muted">{t("To confirm")}</span>;
}

export function WarrantyView() {
  const { L, t } = useT();
  const w = L(wContent);
  return (
    <div className="pb-24 md:pb-[120px]">
      <section className="container-site grid items-center gap-10 pt-[120px] md:pt-[150px] lg:grid-cols-[1fr_608px]">
        <div>
          <nav aria-label={t("Breadcrumb")} className="text-[14px] text-muted">
            <Link href="/support/how-to-use" className="hover:text-heading">
              {t("Support")}
            </Link>{" "}
            / <span className="text-text-2">{w.title}</span>
          </nav>
          <h1 className="font-display mt-4 text-[44px] font-semibold leading-[1.1] text-heading md:text-[64px]">{w.title}</h1>
          <p className="mt-6 max-w-[540px] text-[17px] leading-[1.6] text-text-2 md:text-[20px]">{w.intro}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="#help" className="pill bg-button-dark text-[17px] text-white">
              {t("Request service")}
            </Link>
            <Link href="#passport" className="pill border border-heading text-[17px] text-heading">
              {t("Register your RUBA")}
            </Link>
          </div>
        </div>
        <Image src={w.hero} alt={t("A hand holding the RUBA module on its patch")} width={608} height={405} priority className="h-auto w-full rounded-[16px]" />
      </section>

      <section aria-label={t("Find your situation")} className="container-site mt-(--space-section)">
        <ul className="trio grid gap-6 md:grid-cols-3">
          {w.situations.map((s) => (
            <li key={s.title} className="flex flex-col rounded-[20px] bg-cream p-8">
              <Image src={s.image} alt="" width={122} height={122} />
              <h2 className="mt-4 text-[20px] font-semibold text-heading md:text-[22px]">{s.title}</h2>
              <p className="mt-2 flex-1 text-[15px] leading-[1.5] text-text-2 md:text-[16px]">{s.text}</p>
              <Link href={s.href} className="mt-6 text-[16px] font-semibold text-heading underline-offset-4 hover:underline">
                {s.cta} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="coverage" className="container-site mt-24 scroll-mt-28 md:mt-[120px]">
        <SectionHead eyebrow={w.coverage.eyebrow} title={w.coverage.title} text={w.coverage.text} />
        <dl className="trio mt-10 grid gap-6 md:grid-cols-3">
          {w.coverage.facts.map((f) => (
            <div key={f.title} className="rounded-[20px] border border-[#e3d2c7] p-6">
              <dt className="text-[18px] font-semibold text-heading">
                {f.title}
                {f.toConfirm && <ToConfirm />}
              </dt>
              <dd className="mt-2 text-[16px] leading-[1.5] text-text-2">{f.text}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid grid-cols-2 gap-[clamp(8px,2.4vw,24px)] md:gap-6">
          {[
            { t: "Covered", list: w.coverage.covered, ok: true },
            { t: "Not covered", list: w.coverage.notCovered, ok: false },
          ].map((g) => (
            <div key={g.t} className="rounded-[20px] bg-cream p-[clamp(12px,4vw,32px)] md:p-8">
              <h3 className="text-[clamp(14px,4.4vw,22px)] font-semibold text-heading md:text-[22px]">{t(g.t)}</h3>
              <ul className="mt-[clamp(10px,3vw,20px)] space-y-[clamp(8px,2.4vw,16px)] md:mt-5 md:space-y-4">
                {g.list.map((x) => (
                  <li key={x} className="flex gap-[clamp(6px,2vw,12px)] text-[clamp(11.5px,3.3vw,16px)] leading-[1.45] text-text md:text-[17px] md:leading-[1.5]">
                    <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] ${g.ok ? "bg-[#6f8b62] text-white" : "bg-[#d6c4b8] text-heading"}`}>
                      {g.ok ? "✓" : "✕"}
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="troubleshooting" className="container-site mt-24 scroll-mt-28 md:mt-[120px]">
        <SectionHead eyebrow={w.troubleshooting.eyebrow} title={w.troubleshooting.title} text={w.troubleshooting.text} />
        <Troubleshooter />
      </section>

      <section className="container-site mt-(--space-major)">
        <SectionHead eyebrow={w.process.eyebrow} title={w.process.title} text={w.process.text} />
        <ol className="mt-10 grid gap-8 rounded-[24px] bg-[#f5e4d8] p-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {w.process.steps.map((s, i) => (
            <li key={s.title}>
              <Image src={s.image} alt="" width={96} height={96} className="rounded-full" />
              <p className="mt-6 text-[13px] text-text-2">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-[20px] font-medium text-heading">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-text-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="passport" className="container-site mt-24 scroll-mt-28 md:mt-[120px]">
        <div className="grid items-center gap-8 overflow-hidden rounded-[24px] bg-cream lg:grid-cols-[1fr_588px]">
          <div className="p-8 md:p-[48px]">
            <p className="text-[17px] font-medium text-point">{w.passport.eyebrow}</p>
            <h2 className="font-display mt-2 text-[30px] font-semibold leading-[1.2] text-heading md:text-[40px]">
              {w.passport.title[0]}
              <br />
              {w.passport.title[1]}
            </h2>
            <ul className="mt-8 space-y-4">
              {w.passport.bullets.map((b) => (
                <li key={b} className="flex gap-3 text-[16px] text-text md:text-[18px]">
                  <span aria-hidden className="text-point">
                    ✓
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/account#devices" className="pill bg-button-dark text-[16px] text-white">
                {t("Register my device")}
              </Link>
              <Link href="/account" className="pill border border-heading text-[16px] text-heading">
                {t("About RUBA Passport")}
              </Link>
            </div>
            <p className="mt-6 text-[14px] text-text-2">
              {w.passport.note}
              <ToConfirm />
            </p>
          </div>
          <Image src={w.passport.image} alt={t("Model wearing RUBA while using her phone")} width={588} height={516} className="h-full w-full object-cover" />
        </div>
      </section>

      <section id="help" className="container-site mt-24 scroll-mt-28 md:mt-[120px]">
        <SectionHead title={w.help.title} text={w.help.text} />
        <ul className="trio mt-10 grid gap-6 md:grid-cols-3">
          <li className="rounded-[20px] bg-cream p-8">
            <h3 className="text-[20px] font-semibold text-heading">{t("RUBA Assistant")}</h3>
            <p className="mt-2 text-[15px] text-text-2">{t("Instant answers about using RUBA, orders and returns—any time.")}</p>
            <p className="mt-6 rounded-[12px] border border-dashed border-muted p-3 text-[13px] text-text-2">{t("Chat service not connected yet.")}</p>
          </li>
          <li className="rounded-[20px] bg-cream p-8">
            <h3 className="text-[20px] font-semibold text-heading">{t("Send a message")}</h3>
            <p className="mt-2 text-[15px] text-text-2">{t("We reply by email within 1 business day.")}</p>
            <a href={`mailto:${site.supportEmail}?subject=RUBA%20service%20request`} className="pill mt-6 bg-button-dark text-[16px] text-white">
              {t("Write to us")}
            </a>
          </li>
          <li className="rounded-[20px] bg-cream p-8">
            <h3 className="text-[20px] font-semibold text-heading">
              {t("Call us")}
              <ToConfirm />
            </h3>
            <p className="mt-2 text-[15px] text-text-2">
              <a href={`tel:${w.help.phone.replace(/[^+\d]/g, "")}`} className="font-semibold text-heading">
                {w.help.phone}
              </a>
              <br />
              {w.help.phoneHours}
            </p>
          </li>
        </ul>
      </section>
    </div>
  );
}
