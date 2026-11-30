"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "@/components/icons";
import { withBasePath } from "@/lib/basePath";
import { useT } from "@/i18n";

export type AccordionItem = { id: string; title: ReactNode; content: ReactNode };

/** Accessible accordion (button + region), used by FAQ blocks across Technology and Support. */
export function Accordion({ items, className = "", itemClassName = "" }: { items: AccordionItem[]; className?: string; itemClassName?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className={className}>
      {items.map((it) => {
        const isOpen = open === it.id;
        return (
          <div key={it.id} id={it.id} className={`scroll-mt-28 ${itemClassName}`}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${it.id}-panel`}
                onClick={() => setOpen(isOpen ? null : it.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-medium text-heading md:text-[18px]"
              >
                {it.title}
                <ChevronDown className={`size-6 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div
              id={`${it.id}-panel`}
              role="region"
              className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className="pb-5 text-[15px] leading-[1.6] text-text-2">{it.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Shown wherever the design has a question but no approved answer copy. */
export function AnswerPending() {
  const { t, zh } = useT();
  const gap = zh ? "" : " ";
  return (
    <p>
      {t("The approved answer hasn’t been supplied yet.")}
      {gap}
      <a href={withBasePath("/support/faq/#contact")} className="underline underline-offset-4">
        {t("Contact RUBA Support")}
      </a>
      {gap}
      {t("in the meantime.")}
    </p>
  );
}
