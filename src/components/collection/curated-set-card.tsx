"use client";

import Image from "next/image";
import { useState } from "react";
import { Price } from "@/components/ui/price";
import { CollectionAddToBag, type PurchasableCollectionComponent, type PurchasableCollectionSet } from "@/components/collection/collection-actions";
import { getCuratedSetDiscountPercent } from "@/lib/curated-collections";
import { formatEGP } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { PROMOTIONAL_DISCOUNTS_ENABLED } from "@/lib/promotions";

export function CuratedSetCard({
  set,
  index,
  collectionName,
  collectionSlug,
}: {
  set: PurchasableCollectionSet & {
    image: string;
    aspectRatio: string;
    smallComponents?: PurchasableCollectionComponent[];
  };
  index: number;
  collectionName: string;
  collectionSlug: string;
}) {
  const { locale } = useI18n();
  const hasSmallOption = Boolean(set.smallComponents && set.smallComponents.length > 0);
  const [sizeOption, setSizeOption] = useState<"large" | "small">("large");
  const activeComponents =
    hasSmallOption && sizeOption === "small" && set.smallComponents
      ? set.smallComponents
      : set.components;

  const total = activeComponents.reduce((sum, component) => sum + (component.product?.price ?? 0) * component.quantity, 0);
  const componentCount = activeComponents.reduce((sum, component) => sum + component.quantity, 0);
  const discountPercent = PROMOTIONAL_DISCOUNTS_ENABLED
    ? getCuratedSetDiscountPercent(componentCount, collectionSlug)
    : 0;
  const discountedTotal = total - Math.round(total * discountPercent / 100);

  return (
    <article className="curated-set-card">
      <div className="curated-set-image" style={{ aspectRatio: set.aspectRatio }}>
        <Image
          src={set.image}
          alt={`${collectionName}, set ${index + 1}`}
          fill
          quality={100}
          sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 31vw"
          className="object-contain"
        />
        <span className="curated-set-number">SET {String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="curated-set-content">
        <h3>Set {String(index + 1).padStart(2, "0")}</h3>
        {hasSmallOption && (
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={locale === "ar" ? "اختر حجم المجموعة" : "Select set size"}>
            <button
              type="button"
              onClick={() => setSizeOption("large")}
              aria-pressed={sizeOption === "large"}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                sizeOption === "large"
                  ? "border-[#82234d] bg-[#82234d] text-white"
                  : "border-[#ebc4d3] bg-white text-plum hover:border-[#82234d]/60"
              }`}
            >
              {locale === "ar" ? "الحجم الكبير" : "Large size"}
            </button>
            <button
              type="button"
              onClick={() => setSizeOption("small")}
              aria-pressed={sizeOption === "small"}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                sizeOption === "small"
                  ? "border-[#82234d] bg-[#82234d] text-white"
                  : "border-[#ebc4d3] bg-white text-plum hover:border-[#82234d]/60"
              }`}
            >
              {locale === "ar" ? "الحجم الصغير" : "Small size"}
            </button>
          </div>
        )}
        <ul className="curated-set-components">
          {activeComponents.map((component, componentIndex) => (
            <li key={`${component.slug}-${componentIndex}`}>
              {component.product ? (
                <>
                  <span>
                    {component.product.nameEn}
                    {component.quantity > 1 ? ` × ${component.quantity}` : ""}
                  </span>
                  <span>{component.product.size}</span>
                </>
              ) : (
                <span>Catalog product missing: {component.slug}</span>
              )}
            </li>
          ))}
        </ul>
        <div className="curated-set-footer">
          <div>
            <span className="curated-total-label">Set total</span>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <Price price={discountedTotal} size="lg" showDiscount={false} />
              {discountPercent > 0 ? <span className="text-xs text-muted line-through">{formatEGP(total)}</span> : null}
              {discountPercent > 0 ? <span className="rounded-full bg-gold/20 px-2 py-1 text-[0.65rem] font-bold text-plum">Save {discountPercent}%</span> : null}
            </div>
          </div>
          <CollectionAddToBag set={{ ...set, components: activeComponents }} label="Add set to cart" />
        </div>
      </div>
    </article>
  );
}
