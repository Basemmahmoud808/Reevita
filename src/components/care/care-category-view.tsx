"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductGrid } from "@/components/product/product-grid";
import type { CareCategoryConfig } from "@/lib/care-categories";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/lib/types";

export function CareCategoryView({
  care,
  products,
}: {
  care: CareCategoryConfig;
  products: Product[];
}) {
  const { locale } = useI18n();

  return (
    <div className="container-luxe curated-collection-page">
      <Link href="/#care-categories" className="curated-back-link">
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {locale === "ar" ? "العودة لأقسام العناية" : "Back to Care Categories"}
      </Link>

      <h1 className="sr-only">{locale === "ar" ? care.nameAr : care.nameEn}</h1>

      {products.length > 0 ? (
        <section aria-label={locale === "ar" ? care.nameAr : care.nameEn}>
          <ProductGrid products={products} prioritizeFirst className="mt-4" />
        </section>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-[#ebc4d3] bg-white/60 px-6 py-16 text-center">
          <h2 className="display-md text-xl">
            {locale === "ar" ? "قريباً في ريفيتا" : "Coming soon to REEVITA"}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {locale === "ar"
              ? "نجهز لكم منتجات العناية بالبشرة بتركيبات طبيعية لطيفة. تصفحي باقي المنتجات المتاحة الآن."
              : "Our gentle skincare line is launching soon. Explore our available body and hair care products in the meantime."}
          </p>
          <Link href="/shop" className="btn btn-primary mt-6 inline-flex">
            {locale === "ar" ? "تصفح كل المنتجات" : "View all products"}
          </Link>
        </div>
      )}
    </div>
  );
}
