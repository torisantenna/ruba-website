import type { Metadata } from "next";
import { NoticeView } from "./NoticeView";

export const metadata: Metadata = {
  title: "Notice",
  description: "The latest RUBA events, campaigns and press coverage.",
  alternates: { canonical: "/support/notice" },
};

/** Notice — Figma 3872:50295. Event detail pages and article URLs were not designed/supplied. */

export default function NoticePage() {
  return <NoticeView />;
}
