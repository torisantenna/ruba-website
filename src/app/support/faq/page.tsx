import type { Metadata } from "next";
import { FaqPage } from "./FaqPage";

export const metadata: Metadata = {
  title: "FAQ & Q&A",
  description: "Answers to common questions about RUBA products, usage, orders, shipping, returns and warranty.",
  alternates: { canonical: "/support/faq" },
};

export default function Page() {
  return <FaqPage />;
}
