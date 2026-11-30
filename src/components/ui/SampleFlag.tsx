"use client";

import { site } from "@/config/site";
import { useT } from "@/i18n";

/**
 * Marks layout placeholder content (e.g. the duplicated review cards in Figma) so it is never
 * mistaken for approved, genuine customer content. Hidden with NEXT_PUBLIC_SHOW_CONTENT_FLAGS=false
 * once real data is connected.
 */
export function SampleFlag({ label = "Sample content · pending approval", className = "" }: { label?: string; className?: string }) {
  const { t } = useT();
  if (!site.showContentFlags) return null;
  return (
    <span className={`inline-block w-fit rounded-full border border-dashed border-muted px-2 py-0.5 text-[11px] text-muted ${className}`}>
      {t(label)}
    </span>
  );
}
