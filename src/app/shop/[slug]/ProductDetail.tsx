"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useEffect, useState } from "react";
import { findProduct, products } from "@/data/products";
import { gallery as galleryContent, type OutcomeKey } from "@/content/pdp";
import { useStore } from "@/lib/store";
import { useT } from "@/i18n";
import { PurchasePanel } from "@/components/pdp/PurchasePanel";
import { Editorial } from "@/components/pdp/Editorial";
import { ExploreModal } from "@/components/pdp/ExploreModal";

/**
 * Explore RUBA button tones — sampled from Figma 4030:26153 (light) and 3872:44875 (dark).
 * Static class strings chosen from banner data, so the colour is fixed at render: no flash on load.
 */
const EXPLORE_TONE = {
  light:
    "border-[#ffdcc4] bg-[linear-gradient(160deg,#ffe5d4_0%,#feb780_100%)] text-[#4f2a17] focus-visible:outline-[#4f2a17]",
  dark: "border-[#865435] bg-[linear-gradient(160deg,#bd9f8b_0%,#8c5e3f_100%)] text-white focus-visible:outline-white",
} as const;

/**
 * Product detail — Figma 3872:44868 (page) / 3872:45139 (with exploration modal open).
 * Left: 624px gallery + 625px editorial column. Right: 538px purchase panel, sticky.
 */
export function ProductDetail({ slug }: { slug: string }) {
  const { market, hydrated } = useStore();
  const { L, t, f } = useT();
  const gallery = L(galleryContent);
  const product = findProduct(market.code, slug);
  const [explore, setExplore] = useState<{ open: boolean; key: OutcomeKey }>({ open: false, key: "hydration" });

  // Deep link: /shop/custom-kit#clinical opens on the clinical section; ?explore=1 opens the modal.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("explore")) setExplore({ open: true, key: "hydration" });
  }, []);

  if (hydrated && !product) {
    const other = products.find((p) => p.slug === slug);
    return (
      <div className="container-site pb-32 pt-[160px] text-center">
        <h1 className="font-display text-[36px] font-semibold text-heading">{f("Not available in {country}", { country: t(market.label) })}</h1>
        <p className="mx-auto mt-4 max-w-[520px] text-text-2">
          {other ? f("{name} is sold in a different market.", { name: other.name }) : t("We couldn’t find this product.")}{" "}
          {f("Browse the kits available for {country}.", { country: t(market.label) })}
        </p>
        <Link href="/shop" className="pill mt-8 bg-button-dark text-white">
          {t("Go to Shop")}
        </Link>
      </div>
    );
  }
  if (!product) return <div className="min-h-[80vh]" aria-busy="true" />;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-[100px] md:px-8 md:pt-[127px] xl:px-[110px]">
      <nav aria-label="Breadcrumb" className="mb-4 text-[14px] text-muted">
        <Link href="/shop" className="hover:text-heading">
          {t("Shop")}
        </Link>{" "}
        / <span className="text-text-2">{product.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,625px)_minmax(0,538px)] lg:justify-between">
        <div>
          <div className="relative overflow-hidden">
            <Image src={gallery.main.src} alt={gallery.main.alt} width={gallery.main.w} height={gallery.main.h} priority className="h-auto w-full" />
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setExplore({ open: true, key: "hydration" })}
              style={{ right: gallery.main.buttonPos.right, bottom: gallery.main.buttonPos.bottom }}
              className={`absolute hidden min-[480px]:flex h-10 items-center gap-6 rounded-full border px-5 text-[11px] font-semibold transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 ${
                EXPLORE_TONE[gallery.main.buttonTone]
              }`}
            >
              {gallery.badge} <span aria-hidden>→</span>
            </button>
          </div>
          {/* Below 480px the banner is too small to hold the button clear of its badge: show it under the image. */}
          <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setExplore({ open: true, key: "hydration" })}
          className={`mt-3 ml-auto flex w-fit min-[480px]:hidden h-10 items-center gap-6 rounded-full border px-5 text-[11px] font-semibold transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 ${
            EXPLORE_TONE[gallery.main.buttonTone]
          }`}
            >
          {gallery.badge} <span aria-hidden>→</span>
            </button>
          <ul className="mt-6 grid grid-cols-4 gap-4" aria-label={t("Product highlights")}>
            {gallery.thumbs.map((t) => (
              <li key={t.src}>
                <a href={t.target} className="block overflow-hidden transition-opacity hover:opacity-80" aria-label={t.alt}>
                  <Image src={t.src} alt="" width={144} height={144} className="h-auto w-full" />
                </a>
              </li>
            ))}
          </ul>
          <div id="wearable" className="mt-[72px] scroll-mt-28">
            <Editorial onExplore={(key = "hydration") => setExplore({ open: true, key })} />
          </div>
        </div>
        <aside aria-label={t("Purchase options")} className="lg:sticky lg:top-[110px] lg:self-start">
          <PurchasePanel product={product} />
        </aside>
      </div>
      <div className="h-24" />
      <ExploreModal open={explore.open} initial={explore.key} onClose={() => setExplore((s) => ({ ...s, open: false }))} />
    </div>
  );
}
