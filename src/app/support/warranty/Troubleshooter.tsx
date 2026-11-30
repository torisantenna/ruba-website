"use client";

import Link from "next/link";
import { useState } from "react";
import { warranty as warrantyContent } from "@/content/support";
import { useT } from "@/i18n";

export function Troubleshooter() {
  const { L, t } = useT();
  const warranty = L(warrantyContent);
  const issues = warranty.troubleshooting.issues;
  const [i, setI] = useState(0);
  const cur = issues[i];
  return (
    <div className="mt-10 grid gap-6 rounded-[24px] bg-cream p-6 md:grid-cols-[360px_1fr] md:p-[48px]">
      <div>
        <p id="issue-label" className="text-[16px] font-medium text-text-2">
          {t("What’s happening?")}
        </p>
        <div role="radiogroup" aria-labelledby="issue-label" className="mt-4 space-y-3">
          {issues.map((it, k) => (
            <button
              key={it.label}
              type="button"
              role="radio"
              aria-checked={k === i}
              onClick={() => setI(k)}
              className={`block w-full rounded-[14px] border px-5 py-4 text-left text-[16px] transition-colors md:text-[18px] ${
                k === i ? "border-heading bg-heading text-cream" : "border-[#e3d2c7] bg-white text-heading hover:border-heading"
              }`}
            >
              {it.label}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="rounded-[18px] bg-white p-6 md:p-10">
        <h3 className="font-display text-[22px] font-semibold text-heading md:text-[28px]">{cur.heading}</h3>
        {cur.steps.length ? (
          <ol className="mt-6 space-y-5">
            {cur.steps.map((s, k) => (
              <li key={s} className="flex gap-4 text-[16px] leading-[1.6] text-text md:text-[18px]">
                <span className="font-semibold text-point">{String(k + 1).padStart(2, "0")}</span>
                {s}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-6 rounded-[12px] border border-dashed border-muted p-4 text-[15px] text-text-2">
            {t("Approved troubleshooting steps for this issue haven’t been supplied yet. Please contact our team.")}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#efe2d9] pt-6">
          <span className="text-[16px] font-medium text-heading">{warranty.troubleshooting.stillTitle}</span>
          <Link href="#help" className="pill bg-button-dark text-[16px] text-white">
            {t("Request service")}
          </Link>
        </div>
      </div>
    </div>
  );
}
