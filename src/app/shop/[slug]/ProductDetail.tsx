"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { findProduct, products } from "@/data/products";
import { type OutcomeKey } from "@/content/pdp";
import { useStore } from "@/lib/store";
import { useT } from "@/i18n";
import { PurchasePanel } from "@/components/pdp/PurchasePanel";
import { Editorial } from "@/components/pdp/Editorial";
import { ExploreModal } from "@/components/pdp/ExploreModal";
import { GalleryCarousel } from "@/components/pdp/GalleryCarousel";

/**
 * Product detail — Figma 3872:44868 (page) / 3872:45139 (with exploration modal open).
 * Left: 624px gallery + 625px editorial column. Right: 538px purchase panel, sticky.
 */
export function ProductDetail({ slug }: { slug: string }) {
  const { market, hydrated } = useStore();
  const { t, f } = useT();
  const product = findProduct(market.code, slug);
  const [explore, setExplore] = useState<{ open: boolean; key: OutcomeKey }>({ open: false, key: "eye" });

  // Deep link: /shop/custom-kit#clinical opens on the clinical section; ?explore=1 opens the modal.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("explore")) setExplore({ open: true, key: "eye" });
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
    <div className="mx-auto max-w-[1440px] px-5 pt-[88px] md:px-8 md:pt-[127px] xl:px-[110px]">
      <nav aria-label="Breadcrumb" className="mb-4 text-[14px] text-muted">
        <Link href="/shop" className="hover:text-heading">
          {t("Shop")}
        </Link>{" "}
        / <span className="text-text-2">{product.name}</span>
      </nav>
      {/* Below 1024px the left column dissolves (display: contents) so the purchase panel sits right
          under the gallery — product name, price and Add to Cart come before the long editorial. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,625px)_minmax(0,538px)] lg:justify-between">
        <div className="contents lg:block">
          <div className="order-1 min-w-0 lg:order-none">
            <GalleryCarousel onExplore={() => setExplore({ open: true, key: "eye" })} paused={explore.open} />
          </div>
          <div id="wearable" className="order-3 min-w-0 scroll-mt-28 lg:order-none lg:mt-[72px]">
            <Editorial onExplore={(key = "eye") => setExplore({ open: true, key })} />
          </div>
        </div>
        <aside aria-label={t("Purchase options")} className="order-2 min-w-0 lg:sticky lg:top-[110px] lg:order-none lg:self-start">
          <PurchasePanel product={product} />
        </aside>
      </div>
      <div className="h-24" />
      <ExploreModal open={explore.open} initial={explore.key} onClose={() => setExplore((s) => ({ ...s, open: false }))} />
    </div>
  );
}
