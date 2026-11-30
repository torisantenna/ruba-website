"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { formatPrice } from "@/config/markets";
import type { Product } from "@/data/products";
import { shopCopy } from "@/content/shop";
import { useT } from "@/i18n";
import { useStore } from "@/lib/store";
import { BagIcon, HeartIcon, StarIcon } from "@/components/icons";
import { toast } from "@/components/ui/Toaster";

/**
 * Shop product card — Figma 3872:46093 group: image 385 × 365 r16, heart at (332, 329),
 * title DM Sans SemiBold 24 + Regular 20 #3a2b23, unit line Medium 20/12 #897261 lh 1.6,
 * price SemiBold 24 #4f2a17, rating Regular 14 #57463d, bag icon at right.
 */
const CARD_SIZES = "(min-width: 1280px) 385px, (min-width: 768px) 33vw, 100vw";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { market, add, wishlist, toggleWishlist } = useStore();
  const { L, t: tr, f } = useT();
  const t = L(shopCopy(market));
  const liked = wishlist.includes(`${market.code}:${product.slug}`);
  const href = `/shop/${product.slug}`;
  const monthly = product.billing === "monthly";

  return (
    <article className="group relative">
      <div className="group/media relative aspect-[385/365] overflow-hidden rounded-[16px]">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            priority={priority}
            sizes={CARD_SIZES}
            className={
              product.hoverImage
                ? "object-cover"
                : "object-cover transition-transform duration-700 ease-[var(--ease-premium)] group-hover:scale-[1.03]"
            }
          />
          {product.hoverImage && (
            /*
             * Kit composition — crossfades in over the campaign image while the pointer is on the image.
             * The default image stays fully opaque underneath, so the fade never reveals a blank frame.
             * Tailwind v4 `hover:` only applies under @media (hover: hover), so it never sticks on touch;
             * taps go straight to the product page. Loaded with the card (not on hover) so the first
             * transition has no delay.
             */
            <Image
              src={product.hoverImage}
              alt=""
              aria-hidden
              fill
              loading={priority ? "eager" : "lazy"}
              sizes={CARD_SIZES}
              className="pointer-events-none object-cover opacity-0 transition-opacity duration-300 ease-in-out will-change-[opacity] group-hover/media:opacity-100 motion-reduce:transition-none"
            />
          )}
        </Link>
        <button
          type="button"
          aria-pressed={liked}
          aria-label={t.wishlist}
          onClick={() => toggleWishlist(product.slug)}
          className="absolute bottom-[12px] right-[16px] grid size-10 place-items-center text-white drop-shadow"
        >
          <HeartIcon filled={liked} className="size-[25px]" />
        </button>
      </div>
      <div className="relative px-[28px] pt-[24px]">
        <h2 className="text-[22px] font-semibold leading-normal text-ink-soft md:text-[24px]">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>{" "}
          <span className="text-[18px] font-normal md:text-[20px]">
            {monthly ? t.planPatches(product.totalPatches) : t.totalPatches(product.totalPatches)}
          </span>
        </h2>
        <p className="mt-[6px] font-medium leading-[1.6] text-[#897261]">
          <span className="text-[20px]">{product.unitLabel}</span>
          {product.unitDetail && (
            // Subscription detail is set at the label size in Figma (4030:25514); kits use the 12px detail.
            <span className={monthly ? "ml-1 text-[20px]" : "ml-1 text-[12px]"}>[{product.unitDetail}]</span>
          )}
        </p>
        <p className="mt-[20px] text-[24px] font-semibold leading-normal text-heading">{formatPrice(product.price, market)}
          {monthly && t.perMonth}
        </p>
        <p className="mt-[8px] flex items-center text-[14px] text-button-dark">
          <StarIcon filled={false} className="size-4 text-button-dark" />
          <span className="ml-[2px]">{product.rating.score.toFixed(1)}</span>
          <span aria-hidden className="mx-[6px] h-[14px] w-px bg-button-dark/60" />
          <span>{t.reviews(product.rating.count)}</span>
        </p>
        <button
          type="button"
          onClick={() => {
            add(product.slug, 1);
            toast(f("{name} added to cart", { name: product.name }), { href: "/cart", cta: tr("View cart") });
          }}
          aria-label={`${t.addToCart}: ${product.name}`}
          className="absolute bottom-[2px] right-[28px] grid size-10 place-items-center rounded-full text-heading transition-colors hover:bg-heading hover:text-cream"
        >
          <BagIcon className="h-[23px] w-[21px]" />
        </button>
      </div>
    </article>
  );
}
