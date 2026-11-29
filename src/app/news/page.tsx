import type { Metadata } from "next";
import { NewsList } from "./NewsList";

export const metadata: Metadata = {
  title: "News",
  description: "RUBA and ASEN brand news, insights and science & research stories.",
  alternates: { canonical: "/news" },
};

export default function NewsPage() {
  return <NewsList />;
}
