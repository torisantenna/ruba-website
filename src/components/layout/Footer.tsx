"use client";

import Link from "next/link";
import { useState } from "react";
import { footerNav, site } from "@/config/site";
import { ChevronDown } from "@/components/icons";
import { useT } from "@/i18n";

/**
 * Global footer — Figma "Site / Footer" (3160:3998), identical on every page ("footer 고정").
 * 1440 × 526, bg #3c302c; columns at x 528 / 704 / 880 / 1056 / 1232 (176px pitch).
 */
export function Footer() {
  const { t, market } = useT();
  // Mobile (<640px): link columns collapse into an accordion so the footer stays short.
  const [openCol, setOpenCol] = useState<string | null>(null);
  return (
    <footer className="bg-espresso text-footer-text">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-12 min-[360px]:px-6 sm:pb-12 sm:pt-16 md:px-16 md:pt-20">
        <div className="grid gap-10 sm:gap-12 xl:grid-cols-[464px_1fr]">
          <div>
            <Link
              href="/"
              className="font-display text-[26px] font-medium leading-[26px] tracking-[3.6px] text-white"
              aria-label={t("RUBA home")}
            >
              RUBA
            </Link>
            <p className="mt-[25px] text-[14px] leading-[22px]">
              {t("Warm science. Everyday beauty.")}
              <br />
              {t("Hands-free microcurrent care by ASEN.")}
            </p>
            <p className="mt-[20px] text-[14px] leading-[22px]">
              {t("RUBA Support")} · {t(site.supportHours)}
              <br />
              <a href={`mailto:${site.supportEmail}`} className="hover:text-white">
                {site.supportEmail}
              </a>
            </p>
          </div>
          <nav aria-label={t("Footer")} className="grid grid-cols-1 border-t border-white/14 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 sm:border-0 xl:grid-cols-5 xl:gap-x-8">
            {footerNav.map((col) => {
              const open = openCol === col.title;
              const id = `footer-col-${col.title.replace(/\W/g, "")}`;
              return (
              <div key={col.title} className="border-b border-white/14 sm:border-0">
                <h2 className="text-[14px] font-medium leading-[20px] text-white max-sm:hidden">{t(col.title)}</h2>
                <h2 className="sm:hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setOpenCol(open ? null : col.title)}
                    className="flex min-h-[52px] w-full items-center justify-between text-left text-[15px] font-medium text-white"
                  >
                    {t(col.title)}
                    <ChevronDown className={`size-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </button>
                </h2>
                <ul id={id} className={`space-y-[10px] max-sm:pb-5 max-sm:space-y-0 sm:mt-[19px] ${open ? "" : "max-sm:hidden"}`}>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="block text-[14px] leading-[20px] transition-colors hover:text-white max-sm:py-3 sm:max-w-[145px]"
                      >
                        {t(l.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}
          </nav>
        </div>
        <div className="mt-8 flex flex-col sm:mt-14 gap-2 sm:border-t sm:border-white/14 sm:pt-[18px] text-[13px] leading-[26px] text-footer-muted md:flex-row md:justify-between">
          <p>{t("© 2026 ASEN. RUBA is ASEN’s beauty brand.")}</p>
          <p>
            {t("Shipping to")} {market.code === "tw" ? market.nativeLabel : market.label} · {market.currency}
          </p>
        </div>
      </div>
    </footer>
  );
}
