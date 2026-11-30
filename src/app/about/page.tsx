import type { Metadata } from "next";
import { AboutView } from "./AboutView";

export const metadata: Metadata = {
  title: "About RUBA",
  description: "The story, philosophy and science behind RUBA — skincare that doesn’t ask you to pause your day.",
  alternates: { canonical: "/about" },
};

/** About RUBA — Figma 3872:46668. */

export default function AboutPage() {
  return <AboutView />;
}
