"use client";

import { MobileParagraphs } from "@/components/ui/MobileParagraphs";
import { useMemo, useState } from "react";
import { faqCategories, faqs, type FaqCategory } from "@/content/faq";
import { site } from "@/config/site";
import { withBasePath } from "@/lib/basePath";
import { Accordion, AnswerPending } from "@/components/ui/Accordion";
import { SupportHeader } from "@/components/support/SupportHeader";
import { useT } from "@/i18n";

/** FAQ & Q&A — Figma "FAQ & Q&A — Main page" (3872:50366). */
export function FaqPage() {
  const { t, zh } = useT();
  const [cat, setCat] = useState<FaqCategory | "All">("All");
  const [q, setQ] = useState("");
  const list = useMemo(
    () =>
      faqs.filter(
        (f) => (cat === "All" || f.category === cat) && (!q.trim() || t(f.question).toLowerCase().includes(q.trim().toLowerCase()) || f.question.toLowerCase().includes(q.trim().toLowerCase())),
      ),
    [cat, q, t],
  );

  return (
    <>
      <SupportHeader
        title={t("FAQ & Q&A")}
        subtitle={t("Find answers to frequently asked questions or connect directly with our support team for personalized assistance.")}
      />
      <div className="container-site pb-24 pt-10 md:pb-[120px]">
        <nav aria-label={t("Sections")} className="grid gap-4 md:grid-cols-2">
          <a href="#faq" className="rounded-[20px] bg-cream p-6 transition-colors hover:bg-white">
            <span className="block text-[20px] font-semibold text-heading">{t("Frequently Asked Questions")}</span>
            <span className="text-[15px] text-text-2">{t("Official answers from RUBA, ready any time")}</span>
          </a>
          <a href="#qna" className="rounded-[20px] bg-cream p-6 transition-colors hover:bg-white">
            <span className="block text-[20px] font-semibold text-heading">{t("Questions & Answers")}</span>
            <span className="text-[15px] text-text-2">{t("Ask the RUBA team and follow your questions")}</span>
          </a>
        </nav>

        <section id="faq" aria-labelledby="faq-h" className="mt-(--space-section) scroll-mt-28">
          <p className="text-[17px] font-medium text-point">{t("FAQ")}</p>
          <h2 id="faq-h" className="font-display mt-1 text-[32px] font-semibold text-heading md:text-[48px]">
            {t("Frequently Asked Questions")}
          </h2>
          <p className="mt-3 text-[16px] text-text-2 md:text-[18px]">
            {t("Find quick answers to common questions about RUBA products, usage, orders, and customer support.")}
          </p>
          <p className="mt-2 text-[13px] text-muted">{t("Written and reviewed by RUBA Support")}</p>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 flex gap-3">
            <label htmlFor="faq-search" className="sr-only">
              {t("Search frequently asked questions")}
            </label>
            <input
              id="faq-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("Search frequently asked questions")}
              className="h-12 flex-1 rounded-full border border-[#d6c4b8] bg-white px-5 text-[15px] outline-none focus:border-heading"
            />
          </form>
          <div role="group" aria-label={t("Filter by category")} className="mt-5 flex flex-wrap gap-2">
            {(["All", ...faqCategories] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-[14px] transition-colors ${
                  cat === c ? "bg-heading text-cream" : "border border-[#d6c4b8] text-text-2 hover:border-heading"
                }`}
              >
                {t(c)}
              </button>
            ))}
          </div>

          <p className="mt-8 text-[15px] text-text-2" aria-live="polite">
            {zh ? `共 ${list.length} 個問題` : `${list.length} ${list.length === 1 ? t("question") : t("questions")}`}
          </p>
          <Accordion
            className="mt-3 divide-y divide-[#e3d2c7] border-y border-[#e3d2c7]"
            items={list.map((f) => ({
              id: f.id,
              title: (
                <span className="flex flex-col gap-1">
                  <span className="text-[12px] font-normal uppercase tracking-wide text-muted">
                    {t(f.category)}
                    {f.toConfirm && ` · ${t("To confirm")}`}
                  </span>
                  {t(f.question)}
                </span>
              ),
              content: f.answer ? t(f.answer) : <AnswerPending />,
            }))}
          />
          {list.length === 0 && (
            <p className="mt-6 text-text-2">
              {t("No questions match.")} <a href="#contact" className="underline">{t("Ask our team")}</a>
            </p>
          )}
        </section>

        <section id="qna" aria-labelledby="qna-h" className="mt-(--space-major) scroll-mt-28">
          <p className="text-[17px] font-medium text-point">Q&A</p>
          <h2 id="qna-h" className="font-display mt-1 text-[32px] font-semibold text-heading md:text-[48px]">
            {t("Questions & Answers")}
          </h2>
          <p className="mt-3 text-[16px] text-text-2 md:text-[18px]">
            {t("Explore questions from other customers or submit your own question to the RUBA support team.")}
          </p>
          <div className="mt-8 rounded-[20px] border border-dashed border-muted p-8 text-center">
            <p className="text-[16px] text-text-2 max-md:[text-wrap:balance]">
              <MobileParagraphs text={t("The customer Q&A board needs a backend before questions can be posted or listed. The design’s board entries are sample data, so none are shown here.")} />
            </p>
            <a href={`mailto:${site.supportEmail}?subject=Question%20for%20RUBA`} className="pill mt-6 bg-button-dark text-[16px] text-white">
              {t("Ask a Question")}
            </a>
          </div>
        </section>

        <section id="contact" aria-labelledby="help-h" className="mt-(--space-major) scroll-mt-28 rounded-[24px] bg-cream p-8 md:p-12">
          <h2 id="help-h" className="font-display text-[30px] font-semibold text-heading md:text-[40px]">
            {t("Need More Help?")}
          </h2>
          <p className="mt-2 text-[16px] text-text-2">{t("For help with a specific order, or anything FAQ and Q&A can’t solve, reach our team directly.")}</p>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            <li>
              <h3 className="text-[19px] font-semibold text-heading">{t("Contact Support")}</h3>
              <p className="mt-1 text-[15px] text-text-2">{t("Send our team a message about anything RUBA. Add your order number for a faster reply.")}</p>
              <a href={`mailto:${site.supportEmail}`} className="mt-3 inline-block font-semibold text-heading underline underline-offset-4">
                {t("Send a message")}
              </a>
            </li>
            <li>
              <h3 className="text-[19px] font-semibold text-heading">{t("Email Support")}</h3>
              <p className="mt-1 text-[15px] text-text-2">
                {site.supportEmail}
                <br />
                {t("Weekdays 10:00–17:00 KST · Closed weekends and Korean public holidays")}
              </p>
            </li>
            <li>
              <h3 className="text-[19px] font-semibold text-heading">{t("Order Support")}</h3>
              <p className="mt-1 text-[15px] text-text-2">{t("Track a delivery, start a return or get help with a shipping issue.")}</p>
              <div className="mt-3 flex gap-4">
                <a href={withBasePath("/account/#orders")} className="font-semibold text-heading underline underline-offset-4">
                  {t("Track your order")}
                </a>
                <a href={withBasePath("/support/shipping-returns/")} className="font-semibold text-heading underline underline-offset-4">
                  {t("Start a return")}
                </a>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
