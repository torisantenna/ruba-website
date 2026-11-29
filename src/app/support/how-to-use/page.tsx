import type { Metadata } from "next";
import { HowToUse } from "./HowToUse";

export const metadata: Metadata = {
  title: "How to Use",
  description: "Apply RUBA in five steps, prepare for your first use, and keep your device in the best condition.",
  alternates: { canonical: "/support/how-to-use" },
};

export default function Page() {
  return <HowToUse />;
}
