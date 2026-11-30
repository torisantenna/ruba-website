"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useState } from "react";
import { asset } from "@/lib/basePath";
import { useT } from "@/i18n";

/**
 * RUBA News — Figma "News" (3872:47355). Headlines and thumbnails are from the design.
 * Category tags per article and article URLs were not supplied, so the category chips are shown
 * but disabled, and items link nowhere until URLs are added.
 */
const categories = ["All", "Brand news", "Insight", "Science&Research"];
const articles = [
  "ASEN’s RUBA Microcurrent Beauty Device Sells Out at First Pop-up, Eyes Department Store Expansion",
  "ASEN Opens First Pop-up Store for RUBA Beauty Device",
  "ASEN Unveils RUBA Microcurrent Beauty Device at The Hyundai Seoul",
  "60% Quit Within Three Months — Why Beauty Devices End Up Forgotten",
  "Three Ways Microcurrent Affects Skin Cells",
  "ASEN Wins Three Awards, Including the Grand Prize, at ICT AWARD KOREA 2026",
  "How Electronic Patches Are Transforming Healthcare: ASEN Disrupts the Market with Bio-New Materials",
  "From Skincare to Wound Healing: The Potential of Microcurrent Patch Technology",
  "Apply It to Your Face — Microcurrent Skincare Made Simple",
  "ASEN Unveils Ultra-Small Oxygen Device ‘LOXSA’ at CES 2024, Aiming to Improve Convenience for Patients and Healthcare Professionals",
].map((title, i) => ({ title, image: asset(`/images/news/n${i + 1}.png`), url: "" }));

export function NewsList() {
  const { t } = useT();
  const [q, setQ] = useState("");
  const list = articles
    .map((a) => ({ ...a, title: t(a.title) }))
    .filter((a) => a.title.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="container-site pb-(--space-major) pt-[120px] md:pt-[150px]">
      <h1 className="font-display text-[44px] font-semibold text-heading md:text-[64px]">{t("RUBA News")}</h1>
      <p className="mt-3 text-[18px] text-text-2 md:text-[24px]">{t("Discover the latest stories and updates from RUBA")}</p>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-12 flex gap-3">
        <label htmlFor="news-q" className="sr-only">
          {t("Search news by keyword")}
        </label>
        <input
          id="news-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Search news by keyword")}
          className="h-12 flex-1 rounded-full border border-[#d6c4b8] bg-white px-5 text-[15px] outline-none focus:border-heading"
        />
        <button className="h-12 rounded-full bg-button-dark px-6 text-[15px] font-semibold text-white">{t("SEARCH")}</button>
      </form>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t("Categories")}>
        {categories.map((c, i) => (
          <button
            key={c}
            type="button"
            disabled={i > 0}
            aria-pressed={i === 0}
            title={i > 0 ? t("Article categories not supplied yet") : undefined}
            className={`rounded-full px-4 py-2 text-[14px] ${i === 0 ? "bg-heading text-cream" : "border border-[#d6c4b8] text-muted disabled:cursor-not-allowed"}`}
          >
            {t(c)}
          </button>
        ))}
      </div>
      <ul className="mt-10 divide-y divide-[#e3d2c7] border-y border-[#e3d2c7]" aria-live="polite">
        {list.map((a) => (
          <li key={a.title} className="flex items-center gap-6 py-8 md:gap-[60px]">
            <Image src={a.image} alt="" width={192} height={124} className="w-[120px] shrink-0 rounded-[8px] md:w-[192px]" />
            <h2 className="text-[17px] font-medium leading-[1.4] text-heading md:text-[22px]">{a.title}</h2>
          </li>
        ))}
        {list.length === 0 && <li className="py-10 text-center text-text-2">{t("No articles match")} “{q}”</li>}
      </ul>
      <p className="mt-4 text-[13px] text-muted">{t("Article links pending — URLs were not supplied with the design.")}</p>
    </div>
  );
}
