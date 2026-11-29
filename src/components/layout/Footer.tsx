"use client";

import Link from "next/link";
import { footerNav, site } from "@/config/site";
import { useStore } from "@/lib/store";

/**
 * Global footer — Figma "Site / Footer" (3160:3998), identical on every page ("footer 고정").
 * 1440 × 526, bg #3c302c; columns at x 528 / 704 / 880 / 1056 / 1232 (176px pitch).
 */
export function Footer() {
  const { market } = useStore();
  return (
    <footer className="bg-espresso text-footer-text">
      <div className="mx-auto max-w-[1440px] px-6 pb-12 pt-16 md:px-16 md:pt-20">
        <div className="grid gap-12 xl:grid-cols-[464px_1fr]">
          <div>
            <Link
              href="/"
              className="font-display text-[26px] font-medium leading-[26px] tracking-[3.6px] text-white"
              aria-label="RUBA home"
            >
              RUBA
            </Link>
            <p className="mt-[25px] text-[14px] leading-[22px]">
              Warm science. Everyday beauty.
              <br />
              Hands-free microcurrent care by {site.legalEntity}.
            </p>
            <p className="mt-[20px] text-[14px] leading-[22px]">
              RUBA Support · {site.supportHours}
              <br />
              <a href={`mailto:${site.supportEmail}`} className="hover:text-white">
                {site.supportEmail}
              </a>
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-5 xl:gap-x-8">
            {footerNav.map((col) => (
              <div key={col.title}>
                <h2 className="text-[14px] font-medium leading-[20px] text-white">{col.title}</h2>
                <ul className="mt-[19px] space-y-[10px]">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="block max-w-[145px] text-[14px] leading-[20px] transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-white/14 pt-[18px] text-[13px] leading-[26px] text-footer-muted md:flex-row md:justify-between">
          <p>© 2026 {site.legalEntity}. RUBA is {site.legalEntity}’s beauty brand.</p>
          <p>
            Shipping to {market.label} · {market.currency}
          </p>
        </div>
      </div>
    </footer>
  );
}
