import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans/opsz.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StoreProvider } from "@/lib/store";
import { Toaster } from "@/components/ui/Toaster";
import { site } from "@/config/site";
import { withBasePath } from "@/lib/basePath";
import { LocaleSync } from "@/i18n/LocaleSync";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "RUBA Official Global Store — Hands-free microcurrent skincare", template: "%s | RUBA" },
  description:
    "RUBA is a wearable microcurrent patch device by ASEN. Hands-free skincare designed to move with you — 20 minutes, still your time.",
  openGraph: {
    type: "website",
    siteName: "RUBA Official Global Store",
    images: [{ url: withBasePath("/images/home/hero.png"), width: 1440, height: 730, alt: "Model wearing RUBA patches on her cheek" }],
  },
};

export const viewport: Viewport = { themeColor: "#fff4ed" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <LocaleSync />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
