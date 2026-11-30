import type { Metadata } from "next";
import { WarrantyView } from "./WarrantyView";

export const metadata: Metadata = {
  title: "Warranty & Service",
  description: "What the RUBA warranty covers, quick fixes for common issues, and how to request service.",
  alternates: { canonical: "/support/warranty" },
};

/** Warranty & Service — Figma "Warranty & Service — Design System Refined" (3872:49927). */

export default function WarrantyPage() {
  return <WarrantyView />;
}
