import type { Metadata } from "next";
import { TechnologyPage } from "./TechnologyPage";

export const metadata: Metadata = {
  title: "Technology",
  description: "How RUBA works: a compact microcurrent device, a skin-adhering patch and a secure contact system for hands-free care.",
  alternates: { canonical: "/technology" },
};

export default function Page() {
  return <TechnologyPage />;
}
