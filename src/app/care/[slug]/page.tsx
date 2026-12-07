import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareCategoryView } from "@/components/care/care-category-view";
import { getCareCategoryBySlug, getCareCategoryProducts } from "@/lib/care-categories";
import { staticProducts } from "@/lib/catalog";
import { getProducts } from "@/lib/data/catalog";
import { siteUrl } from "@/lib/env";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const care = getCareCategoryBySlug(slug);
  if (!care) {
    return { title: "Category not found", robots: { index: false, follow: false } };
  }

  const description = `${care.nameEn} — ${care.subtitleEn}. Shop REEVITA Cosmetics in Egypt.`;
  return {
    title: `${care.nameEn} — REEVITA`,
    description,
    alternates: { canonical: `${siteUrl}/care/${care.slug}` },
    openGraph: {
      title: `${care.nameEn} | REEVITA`,
      description,
      url: `${siteUrl}/care/${care.slug}`,
      ...(care.image ? { images: [{ url: care.image, alt: `${care.nameEn} by REEVITA` }] } : {}),
    },
  };
}

export default async function CareCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const care = getCareCategoryBySlug(slug);
  if (!care) notFound();

  const liveProducts = await getProducts();
  const allProducts = liveProducts.length > 0 ? liveProducts : staticProducts;
  const careProducts = getCareCategoryProducts(allProducts, care);

  return <CareCategoryView care={care} products={careProducts} />;
}
