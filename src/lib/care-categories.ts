import type { Product } from "@/lib/types";

export type CareCategorySlug = "hair-care" | "body-care" | "skincare";

export interface CareCategoryConfig {
  slug: CareCategorySlug;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  image?: string;
  mobileImage?: string;
  categorySlugs: readonly string[];
}

export const CARE_CATEGORIES: readonly CareCategoryConfig[] = [
  {
    slug: "hair-care",
    nameAr: "العناية بالشعر",
    nameEn: "Hair Care",
    subtitleAr: "شامبو خالٍ من السلفات ومعطر للشعر",
    subtitleEn: "Sulfate-free shampoo & hair mist",
    image: "/images/care/hair-care.jpg",
    mobileImage: "/images/care/hair-care-mobile.jpg",
    categorySlugs: ["shampoo", "hair-mist"],
  },
  {
    slug: "body-care",
    nameAr: "العناية بالجسم",
    nameEn: "Body Care",
    subtitleAr: "لوشن، زبدة جسم، بادي سبلاش وشاور جل",
    subtitleEn: "Body lotion, butter, splash & shower gel",
    image: "/images/care/body-care.jpg",
    mobileImage: "/images/care/body-care-mobile.jpg",
    categorySlugs: ["body-lotion", "body-butter", "body-splash", "shower-gel"],
  },
  {
    slug: "skincare",
    nameAr: "العناية بالبشرة",
    nameEn: "Skincare",
    subtitleAr: "تركيبات لطيفة لإشراقة وجهك",
    subtitleEn: "Gentle facial care rituals",
    image: "/images/care/skincare.jpg",
    categorySlugs: ["skincare", "face-care", "cleanser", "serum", "moisturizer", "toner", "sunscreen", "face-mask"],
  },
] as const;

export function getCareCategoryBySlug(slug: string): CareCategoryConfig | undefined {
  return CARE_CATEGORIES.find((care) => care.slug === slug);
}

export function getCareCategoryProducts(products: Product[], care: CareCategoryConfig): Product[] {
  const orderMap = new Map<string, number>();
  care.categorySlugs.forEach((categorySlug, index) => {
    orderMap.set(categorySlug, index);
  });

  return products
    .filter((product) => product.isPrimarySizeOption && orderMap.has(product.categorySlug))
    .sort((a, b) => {
      const orderA = orderMap.get(a.categorySlug) ?? Number.MAX_SAFE_INTEGER;
      const orderB = orderMap.get(b.categorySlug) ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
}
