"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GroupedProductCard } from "@/components/product/product-card";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { CuratedCollectionCover } from "@/components/collection/curated-collection-cover";
import { getCollectionDiscountPercent } from "@/lib/curated-collections";
import { CARE_CATEGORIES, getCareCategoryProducts } from "@/lib/care-categories";
import { featuredCollections } from "@/lib/catalog";
import { PROMOTIONAL_DISCOUNTS_ENABLED } from "@/lib/promotions";
import { useI18n } from "@/lib/i18n";
import { useMemo } from "react";
import type { Collection, Product } from "@/lib/types";

const heroImage = "/images/reevita-whitening-hero.webp";
const storyImage = "/images/reevita-discover.jpg";

export function ReferenceHome({ products, collections = [] }: { products: Product[]; collections?: Collection[] }) {
  const { locale } = useI18n();
  const collectionSlides = useMemo(
    () => (collections.length > 0 ? collections : featuredCollections),
    [collections],
  );

  const careCards = useMemo(
    () =>
      CARE_CATEGORIES.map((care) => {
        const items = getCareCategoryProducts(products, care);
        return {
          ...care,
          productCount: items.length,
          lineCount: new Set(items.map((item) => item.categorySlug)).size,
        };
      }),
    [products],
  );

  const groupedBestSellers = useMemo(() => {
    const categoryOrder = ["skincare", "shampoo", "body-lotion", "body-butter", "body-splash", "hair-mist", "shower-gel"];
    return categoryOrder
      .map((categorySlug) =>
        products.filter((product) => product.categorySlug === categorySlug && product.isPrimarySizeOption),
      )
      .filter((variants) => variants.length > 0);
  }, [products]);

  return (
    <div className="reference-home">
      <div>
        <section className="whitening-hero border-b border-[#ebc4d3] bg-gradient-to-br from-[#fff5f8] via-[#fde7ef] to-[#f8dce7]">
          <div className="reference-container py-6 md:py-10">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="lg:order-2">
                <div className="relative mx-auto aspect-[1283/1600] w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#ebc4d3]/80 bg-[#fff5f8] shadow-[0_18px_40px_-24px_rgba(130,35,77,0.35)]">
                  <Image
                    src={heroImage}
                    alt="REEVITA Whitening Cream Sensitive Area — مكونات وفوائد كريم تفتيح المناطق الحساسة"
                    fill
                    priority
                    quality={100}
                    sizes="(max-width: 1023px) 100vw, 460px"
                    loading="eager"
                    fetchPriority="high"
                    className="object-cover"
                  />
                </div>
              </div>

              <div
                key={locale}
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="reference-hero-copy-enter lg:order-1"
              >
                <p className="reference-kicker">
                  {locale === "ar" ? "ريفيتا · جديد · شحن مجاني" : "REEVITA · NEW ARRIVAL · FREE SHIPPING"}
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-[#2b0b1a] sm:text-4xl lg:text-5xl">
                  {locale === "ar" ? "كريم تفتيح المناطق الحساسة" : "Whitening Cream Sensitive Area"}
                </h1>
                <p className="mt-3 max-w-lg text-sm leading-6 text-[#4a2635] sm:text-base">
                  {locale === "ar"
                    ? "تفتيح وتوحيد لون البشرة وتقليل التصبغات ونمو الشعر بتركيبة لطيفة وآمنة."
                    : "Gentle brightening care with Alpha Arbutin, Niacinamide, Licorice Extract & Cyperus Oil."}
                </p>

                <div className="mt-5 grid max-w-md grid-cols-3 gap-2">
                  <Link
                    href="/products/whitening-cream-sensitive-area"
                    className="rounded-xl border border-[#ebc4d3] bg-white/90 px-3 py-2.5 text-center transition-colors hover:border-[#82234d]"
                  >
                    <span className="block text-[0.7rem] font-semibold text-[#6e4b5b]">
                      {locale === "ar" ? "1 قطعة" : "1 piece"}
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-[#2b0b1a] sm:text-base">
                      {locale === "ar" ? "220 ج.م" : "220 EGP"}
                    </span>
                  </Link>
                  <Link
                    href="/products/whitening-cream-sensitive-area"
                    className="rounded-xl border border-[#ebc4d3] bg-white/90 px-3 py-2.5 text-center transition-colors hover:border-[#82234d]"
                  >
                    <span className="block text-[0.7rem] font-semibold text-[#6e4b5b]">
                      {locale === "ar" ? "2 قطعة" : "2 pieces"}
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-[#82234d] sm:text-base">
                      {locale === "ar" ? "330 ج.م" : "330 EGP"}
                    </span>
                  </Link>
                  <Link
                    href="/products/whitening-cream-sensitive-area"
                    className="rounded-xl border border-[#82234d] bg-[#82234d] px-3 py-2.5 text-center text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    <span className="block text-[0.7rem] font-semibold text-[#f5cfa0]">
                      {locale === "ar" ? "3 قطع · عرض" : "3 pieces"}
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-white sm:text-base">
                      {locale === "ar" ? "400 ج.م" : "400 EGP"}
                    </span>
                  </Link>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href="/products/whitening-cream-sensitive-area" className="reference-button">
                    {locale === "ar" ? "اطلبي الآن · شحن مجاني" : "Order Now · Free Shipping"}{" "}
                    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                  </Link>
                  <Link href="/shop" className="reference-outline-button">
                    {locale === "ar" ? "تسوقي كل المنتجات" : "Shop All Products"}{" "}
                    <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <ScrollReveal>
        <section id="care-categories" className="reference-container scroll-mt-20 py-10 md:py-14">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="reference-kicker">{locale === "ar" ? "تسوقي حسب العناية" : "SHOP BY CARE"}</p>
              <h2>{locale === "ar" ? "أقسام العناية والمنتجات" : "Care Categories"}</h2>
            </div>
            <Link href="/shop" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[0.68rem] sm:text-xs">{locale === "ar" ? "عرض كل المنتجات" : "View all products"} <ArrowRight className="size-3.5 rtl:rotate-180" /></Link>
          </div>

          <div className="care-home-grid" aria-label={locale === "ar" ? "أقسام العناية" : "Care categories"}>
            {careCards.map((care) => {
              const isAvailable = care.productCount > 0;
              const title = locale === "ar" ? care.nameAr : care.nameEn;

              const cardInner = (
                <>
                  {care.image ? (
                    care.mobileImage ? (
                      <div className="curated-collection-cover">
                        <Image
                          src={care.mobileImage}
                          alt={title}
                          fill
                          quality={100}
                          sizes="50vw"
                          className="curated-collection-cover-image is-cropped care-mobile-cover-image md:hidden"
                        />
                        <Image
                          src={care.image}
                          alt={title}
                          fill
                          quality={100}
                          sizes="(max-width: 1023px) 50vw, 33vw"
                          className="curated-collection-cover-image is-cropped hidden md:block"
                        />
                      </div>
                    ) : (
                      <CuratedCollectionCover
                        image={care.image}
                        alt={title}
                        fit="cover"
                        sizes="(max-width: 767px) 50vw, 33vw"
                      />
                    )
                  ) : (
                    <div
                      className="curated-collection-cover care-coming-soon-backdrop flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <div className="flex flex-col items-center gap-1.5 opacity-50">
                        <span className="font-serif text-xl tracking-[0.28em] text-[#f5cfa0] uppercase">REEVITA</span>
                        <span className="h-px w-12 bg-[#f5cfa0]/60" />
                      </div>
                    </div>
                  )}
                  {isAvailable && <span className="curated-card-shine" aria-hidden="true" />}
                  <div className="curated-card-badge">
                    {isAvailable ? (
                      <>
                        <span>{locale === "ar" ? `${care.productCount} منتجات` : `${care.productCount} PRODUCTS`}</span>
                        <span className="curated-card-badge-dot" aria-hidden="true">•</span>
                        <span className="curated-card-badge-accent">
                          {locale === "ar" ? `${care.lineCount} أقسام` : `${care.lineCount} LINES`}
                        </span>
                      </>
                    ) : (
                      <span className="curated-card-badge-accent">
                        {locale === "ar" ? "قريباً" : "COMING SOON"}
                      </span>
                    )}
                  </div>
                  <div className="curated-home-card-copy">
                    <span className="curated-home-card-title">{title}</span>
                    <span className="curated-home-card-link">
                      {isAvailable ? (
                        <>
                          <span>{locale === "ar" ? "تصفح المنتجات" : "Explore products"}</span>
                          <ArrowRight className="curated-card-arrow size-4 rtl:rotate-180" aria-hidden />
                        </>
                      ) : (
                        <span>{locale === "ar" ? "قريباً في ريفيتا" : "Coming soon"}</span>
                      )}
                    </span>
                  </div>
                </>
              );

              return isAvailable ? (
                <Link key={care.slug} href={`/care/${care.slug}`} className="curated-home-card care-home-card group">
                  {cardInner}
                </Link>
              ) : (
                <div key={care.slug} className="curated-home-card care-home-card is-coming-soon" aria-disabled="true">
                  {cardInner}
                </div>
              );
            })}
          </div>
        </section>
        </ScrollReveal>

        <ScrollReveal>
        <section id="collections" aria-labelledby="collection-slider-title" className="reference-collection-slider reference-container scroll-mt-20 py-10 md:py-14">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="reference-kicker">{locale === "ar" ? "مجموعات ريفيتا" : "REEVITA COLLECTIONS"}</p>
              <h2 id="collection-slider-title">{locale === "ar" ? "المجموعات" : "Collections"}</h2>
            </div>
            <Link href="/collections" className="hidden items-center gap-2 text-[0.7rem] md:inline-flex">
              {locale === "ar" ? "عرض الكل" : "View all"} <ArrowRight className="size-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {collectionSlides.length > 0 ? (
            <div className="curated-home-grid" aria-label="Curated REEVITA collections">
              {collectionSlides.map((collection) => {
                const discountPercent = PROMOTIONAL_DISCOUNTS_ENABLED
                  ? getCollectionDiscountPercent(collection.slug)
                  : 0;
                return (
                  <Link key={collection.slug} href={`/collections/${collection.slug}`} className="curated-home-card group">
                    <CuratedCollectionCover image={collection.image} alt={`${collection.nameEn} collection`} aspectRatio={collection.coverAspectRatio} fit={collection.coverFit} sizes="(max-width: 700px) 86vw, (max-width: 1100px) 46vw, 40vw" />
                    <span className="curated-card-shine" aria-hidden="true" />
                    <div className="curated-card-badge">
                      <span>{locale === "ar" ? `${collection.setCount} مجموعات` : `${collection.setCount} SETS`}</span>
                      {discountPercent > 0 && (
                        <>
                          <span className="curated-card-badge-dot" aria-hidden="true">•</span>
                          <span className="curated-card-badge-accent">
                            {locale === "ar" ? `خصم ${discountPercent}%` : `SAVE ${discountPercent}%`}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="curated-home-card-copy">
                      <span className="curated-home-card-title">{locale === "ar" ? (collection.nameAr || collection.nameEn) : collection.nameEn}</span>
                      <span className="curated-home-card-link">
                        <span>{locale === "ar" ? "اكتشفي المجموعة" : "Explore collection"}</span>
                        <ArrowRight className="curated-card-arrow size-4 rtl:rotate-180" aria-hidden />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="reference-collection-empty">Collections are coming soon.</div>
          )}
        </section>
        </ScrollReveal>

        <ScrollReveal>
        <section id="best-sellers" className="reference-container scroll-mt-20 py-10 md:py-14">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="reference-kicker">{locale === "ar" ? "مختاراتنا" : "OUR COLLECTION"}</p>
              <h2>{locale === "ar" ? "الأكثر مبيعاً" : "Best Sellers"}</h2>
            </div>
            <Link href="/shop" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[0.68rem] sm:text-xs">
              {locale === "ar" ? "عرض كل المنتجات" : "View all products"} <ArrowRight className="size-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {groupedBestSellers.map((variants, index) => (
              <ScrollReveal key={variants[0]!.categorySlug} className="h-full" delayMs={index * 55}>
                <div className="reference-product-card">
                  <GroupedProductCard products={variants} />
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>
        </ScrollReveal>

        <ScrollReveal>
        <section id="story" className="reference-container scroll-mt-20 pb-12 md:pb-16">
          <div className="reference-story">
            <div className="reference-story-media">
              <Image src={storyImage} alt="REEVITA Cosmetics complete body and hair care lineup" fill quality={100} sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1200px) 50vw, 38rem" loading="lazy" className="object-cover" />
            </div>
            <div className="reference-story-copy">
              <p className="reference-kicker">{locale === "ar" ? "فلسفتنا" : "OUR PHILOSOPHY"}</p>
              <h2 className="mt-3">{locale === "ar" ? <>عناية حقيقية<br />بنتائج ملموسة</> : <>Skincare<br />That Works</>}</h2>
              <p className="mt-3 text-sm leading-6 text-ink/85">{locale === "ar" ? "تركيبات نقية، فعالة ولطيفة لإبراز إشراقتك الطبيعية." : "Clean, effective, and gentle formulas for your natural glow."}</p>
              <a href="#collections" className="reference-outline-button mt-5">{locale === "ar" ? "اكتشفي ريفيتا" : "Discover REEVITA"} <ArrowRight className="size-4 rtl:rotate-180" /></a>
            </div>
          </div>
        </section>
        </ScrollReveal>
      </div>

    </div>
  );
}
