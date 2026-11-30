"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { productsFor, type ShopCategory } from "@/data/products";
import { shopCopy } from "@/content/shop";
import { useT } from "@/i18n";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";

const tabs: ShopCategory[] = ["kits", "refill", "subscription"];

/**
 * Shop listing — Figma US 3872:46069 / SG 3872:45827 / TW 3872:45949.
 * Title Plus Jakarta SemiBold 64/80 #4f2a17; tabs 51px pills, 32px gap (active: 168° gradient
 * #c2a792→#855435, inactive: 1px #a88c77); grid 3 × 385px, 32px column gap.
 */
export function ShopListing() {
  const params = useSearchParams();
  const tab = (tabs.includes(params.get("tab") as ShopCategory) ? params.get("tab") : "kits") as ShopCategory;
  const { market, hydrated } = useStore();
  const { L, t: tr } = useT();
  const t = L(shopCopy(market));
  // Figma shows the Refill Kit inside the "Beauty Device Kits" grid as well — that tab lists every product.
  const items = productsFor(market.code, tab === "kits" ? undefined : tab);

  return (
    <div className="container-site pb-(--space-major) pt-[120px] md:pt-[150px]">
      <h1
        lang={market.contentLocale}
        className="font-display text-center text-[48px] font-semibold leading-[1.25] text-heading md:text-[64px] md:leading-[80px]"
      >
        {t.title}
      </h1>
      <div role="tablist" aria-label={tr("Product categories")} className="mt-8 flex flex-wrap justify-center gap-3 md:gap-8">
        {tabs.map((k) => {
          const active = k === tab;
          return (
            <Link
              key={k}
              role="tab"
              aria-selected={active}
              href={k === "kits" ? "/shop" : `/shop?tab=${k}`}
              scroll={false}
              className={`inline-flex h-[44px] items-center rounded-full px-6 text-[15px] font-medium transition-colors md:h-[51px] md:px-[50px] md:text-[16px] ${
                active
                  ? "bg-[linear-gradient(168deg,#c2a792_0%,#855435_100%)] text-white"
                  : "border border-[#a88c77] text-[#a88c77] hover:bg-[#a88c77]/10"
              }`}
            >
              {t.tabs[k]}
            </Link>
          );
        })}
      </div>

      <div role="tabpanel" aria-label={t.tabs[tab]} className="mt-12 md:mt-[48px]">
        {items.length > 0 ? (
          <ul
            className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 ${hydrated ? "" : "opacity-0"} transition-opacity`}
          >
            {items.map((p, i) => (
              <li key={p.market + p.slug}>
                <ProductCard product={p} priority={i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mx-auto max-w-[560px] rounded-[16px] border border-dashed border-muted p-8 text-center text-[16px] text-text-2">
            {tab === "subscription" ? t.subscriptionEmpty : t.refillEmpty}
          </p>
        )}
      </div>
    </div>
  );
}
