import type { Metadata } from "next";
import { products } from "@/data/products";
import { ProductDetail } from "./ProductDetail";

export function generateStaticParams() {
  return [...new Set(products.map((p) => p.slug))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug && x.market === "us") ?? products.find((x) => x.slug === slug);
  const name = p?.name ?? "Product";
  return {
    title: name,
    description: `${name} — RUBA wearable microcurrent patch device${p ? ` with ${p.totalPatches} patches` : ""}. Hands-free, 20 minutes per session.`,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: p ? { images: [{ url: p.image, alt: p.imageAlt }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}
