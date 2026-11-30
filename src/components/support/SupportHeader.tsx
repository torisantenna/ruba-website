"use client";

import Link from "next/link";
import { useT } from "@/i18n";

/** Shared Support page header — Figma Support frames: title 64 Plus Jakarta, subtitle 24, breadcrumb. */
export function SupportHeader({ title, subtitle, crumb }: { title: string; subtitle?: string; crumb?: string }) {
  const { t } = useT();
  return (
    <header className="container-site pt-[120px] md:pt-[150px]">
      <nav aria-label="Breadcrumb" className="text-[14px] text-muted">
        <Link href="/support/how-to-use" className="hover:text-heading">
          {t("Support")}
        </Link>{" "}
        / <span className="text-text-2">{crumb ?? title}</span>
      </nav>
      <h1 className="font-display mt-4 text-[44px] font-semibold leading-[1.1] text-heading md:text-[64px]">{title}</h1>
      {subtitle && <p className="mt-3 max-w-[760px] text-[18px] leading-[1.5] text-text-2 md:text-[24px]">{subtitle}</p>}
    </header>
  );
}

export function SectionHead({ eyebrow, title, text, center }: { eyebrow?: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-[760px] text-center" : "max-w-[760px]"}>
      {eyebrow && <p className="text-[17px] font-medium text-point md:text-[20px]">{eyebrow}</p>}
      <h2 className="font-display mt-2 text-[32px] font-semibold leading-[1.2] text-heading md:text-[52px]">{title}</h2>
      {text && <p className="mt-4 text-[16px] leading-[1.6] text-text-2 md:text-[20px]">{text}</p>}
    </div>
  );
}
