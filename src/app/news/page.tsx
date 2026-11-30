import type { Metadata } from "next";
import { NewsList } from "./NewsList";

export const metadata: Metadata = {
  title: "News",
  description: "Verified media coverage of RUBA and ASEN — brand news, insights and science & research.",
  alternates: { canonical: "/news" },
};

export default function NewsPage() {
  return <NewsList />;
}
