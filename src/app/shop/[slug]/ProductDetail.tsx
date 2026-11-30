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
          <GalleryCarousel onExplore={() => setExplore({ open: true, key: "hydration" })} paused={explore.open} />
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
