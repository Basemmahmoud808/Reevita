// Centralized product pricing offers and shipping rules.
export const PROMOTIONAL_DISCOUNTS_ENABLED = false;

export function freeGiftSlots(_itemCount: number): number {
  void _itemCount;
  return 0;
}

export const WHITENING_CREAM_SLUG = "whitening-cream-sensitive-area";

export function isFreeShippingProductSlug(slug: string): boolean {
  return slug === WHITENING_CREAM_SLUG;
}

export function cartHasFreeShippingProduct(lines: ReadonlyArray<{ slug: string }>): boolean {
  return lines.some((line) => isFreeShippingProductSlug(line.slug));
}

export interface ProductOfferTier {
  qty: number;
  price: number;
  saving: number;
}

export interface ProductOfferRule {
  groupKey: string;
  bundleQty: number;
  bundlePrice: number;
  singlePrice: number;
  savingPerBundle: number;
  tiers: ReadonlyArray<ProductOfferTier>;
  freeShipping?: boolean;
  labelAr: string;
  labelEn: string;
  shortTagAr: string;
  shortTagEn: string;
}

const OFFER_RULES: Record<string, ProductOfferRule> = {
  whiteningCream: {
    groupKey: "whitening-cream",
    bundleQty: 3,
    bundlePrice: 400,
    singlePrice: 220,
    savingPerBundle: 260,
    tiers: [
      { qty: 2, price: 330, saving: 110 },
      { qty: 3, price: 400, saving: 260 },
    ],
    freeShipping: true,
    shortTagAr: "2 بـ 330 · 3 بـ 400 · شحن مجاني",
    shortTagEn: "2 for 330 · 3 for 400 · Free Shipping",
    labelAr: "عرض خاص: 1 بـ 220 ج.م · 2 بـ 330 ج.م · 3 بـ 400 ج.م + شحن مجاني",
    labelEn: "Special Offer: 1 for 220 · 2 for 330 · 3 for 400 EGP + Free Shipping",
  },
  shampoo: {
    groupKey: "shampoo",
    bundleQty: 2,
    bundlePrice: 300,
    singlePrice: 200,
    savingPerBundle: 100,
    tiers: [{ qty: 2, price: 300, saving: 100 }],
    shortTagAr: "الاتنين بـ 300 ج.م",
    shortTagEn: "2 for 300 EGP",
    labelAr: "عرض الشامبو: الاتنين بـ 300 ج.م بدلاً من 400 ج.م (توفير 100 ج.م)",
    labelEn: "Shampoo Offer: 2 for 300 EGP instead of 400 EGP (Save 100 EGP)",
  },
  showerGel: {
    groupKey: "shower-gel",
    bundleQty: 2,
    bundlePrice: 255,
    singlePrice: 170,
    savingPerBundle: 85,
    tiers: [{ qty: 2, price: 255, saving: 85 }],
    shortTagAr: "الاتنين بـ 255 ج.م",
    shortTagEn: "2 for 255 EGP",
    labelAr: "عرض الشاور جل: الاتنين بـ 255 ج.م بدلاً من 340 ج.م (توفير 85 ج.م)",
    labelEn: "Shower Gel Offer: 2 for 255 EGP instead of 340 EGP (Save 85 EGP)",
  },
  bodyButter200: {
    groupKey: "body-butter-200",
    bundleQty: 2,
    bundlePrice: 400,
    singlePrice: 300,
    savingPerBundle: 200,
    tiers: [{ qty: 2, price: 400, saving: 200 }],
    shortTagAr: "الاتنين بـ 400 ج.م",
    shortTagEn: "2 for 400 EGP",
    labelAr: "عرض زبدة الجسم (200 جم): الاتنين بـ 400 ج.م بدلاً من 600 ج.م (توفير 200 ج.م)",
    labelEn: "Body Butter Offer (200g): 2 for 400 EGP instead of 600 EGP (Save 200 EGP)",
  },
  bodyButter100: {
    groupKey: "body-butter-100",
    bundleQty: 2,
    bundlePrice: 300,
    singlePrice: 200,
    savingPerBundle: 100,
    tiers: [{ qty: 2, price: 300, saving: 100 }],
    shortTagAr: "الاتنين بـ 300 ج.م",
    shortTagEn: "2 for 300 EGP",
    labelAr: "عرض زبدة الجسم الصغير (100 جم): الاتنين بـ 300 ج.م بدلاً من 400 ج.م (توفير 100 ج.م)",
    labelEn: "Mini Body Butter Offer (100g): 2 for 300 EGP instead of 400 EGP (Save 100 EGP)",
  },
  bodyLotion: {
    groupKey: "body-lotion",
    bundleQty: 2,
    bundlePrice: 300,
    singlePrice: 170,
    savingPerBundle: 40,
    tiers: [{ qty: 2, price: 300, saving: 40 }],
    shortTagAr: "الاتنين بـ 300 ج.م",
    shortTagEn: "2 for 300 EGP",
    labelAr: "عرض لوشن الجسم: الاتنين بـ 300 ج.م بدلاً من 340 ج.م (توفير 40 ج.م)",
    labelEn: "Body Lotion Offer: 2 for 300 EGP instead of 340 EGP (Save 40 EGP)",
  },
  bodySplash200: {
    groupKey: "body-splash-200",
    bundleQty: 2,
    bundlePrice: 350,
    singlePrice: 220,
    savingPerBundle: 90,
    tiers: [{ qty: 2, price: 350, saving: 90 }],
    shortTagAr: "الاتنين بـ 350 ج.م",
    shortTagEn: "2 for 350 EGP",
    labelAr: "عرض البادي سبلاش: الاتنين بـ 350 ج.م بدلاً من 440 ج.م (توفير 90 ج.م)",
    labelEn: "Body Splash Offer: 2 for 350 EGP instead of 440 EGP (Save 90 EGP)",
  },
  bodySplash120: {
    groupKey: "body-splash-120",
    bundleQty: 2,
    bundlePrice: 250,
    singlePrice: 150,
    savingPerBundle: 50,
    tiers: [{ qty: 2, price: 250, saving: 50 }],
    shortTagAr: "الاتنين بـ 250 ج.م",
    shortTagEn: "2 for 250 EGP",
    labelAr: "عرض البادي سبلاش الصغير: الاتنين بـ 250 ج.م بدلاً من 300 ج.م (توفير 50 ج.م)",
    labelEn: "Mini Body Splash Offer: 2 for 250 EGP instead of 300 EGP (Save 50 EGP)",
  },
  hairMist: {
    groupKey: "hair-mist",
    bundleQty: 2,
    bundlePrice: 300,
    singlePrice: 200,
    savingPerBundle: 100,
    tiers: [{ qty: 2, price: 300, saving: 100 }],
    shortTagAr: "الاتنين بـ 300 ج.م",
    shortTagEn: "2 for 300 EGP",
    labelAr: "عرض الهير ميست: الاتنين بـ 300 ج.م بدلاً من 400 ج.م (توفير 100 ج.م)",
    labelEn: "Hair Mist Offer: 2 for 300 EGP instead of 400 EGP (Save 100 EGP)",
  },
};

export function getProductOfferRule(slug: string): ProductOfferRule | null {
  if (slug === WHITENING_CREAM_SLUG) return OFFER_RULES.whiteningCream!;
  if (slug.startsWith("shampoo-") && slug !== "shampoo-aloe-vera") return OFFER_RULES.shampoo!;
  if (slug.startsWith("shower-gel-")) return OFFER_RULES.showerGel!;
  if (slug.startsWith("body-butter-") && slug.endsWith("-100")) return OFFER_RULES.bodyButter100!;
  if (slug.startsWith("body-butter-")) return OFFER_RULES.bodyButter200!;
  if (slug.startsWith("body-lotion-")) return OFFER_RULES.bodyLotion!;
  if (slug.startsWith("body-splash-") && slug.endsWith("-120")) return OFFER_RULES.bodySplash120!;
  if (slug.startsWith("body-splash-")) return OFFER_RULES.bodySplash200!;
  if (slug.startsWith("hair-mist-")) return OFFER_RULES.hairMist!;
  return null;
}

export interface AppliedOffer {
  rule: ProductOfferRule;
  bundles: number;
  saving: number;
}

export function calculateProductOfferDiscount(
  lines: ReadonlyArray<{ slug: string; quantity: number }>,
): { discountAmount: number; appliedOffers: AppliedOffer[] } {
  const quantitiesByGroup = new Map<string, { rule: ProductOfferRule; quantity: number }>();

  for (const line of lines) {
    const qty = Math.max(0, Math.floor(Number(line.quantity) || 0));
    if (qty <= 0) continue;
    const rule = getProductOfferRule(line.slug);
    if (!rule) continue;
    const current = quantitiesByGroup.get(rule.groupKey);
    if (current) {
      current.quantity += qty;
    } else {
      quantitiesByGroup.set(rule.groupKey, { rule, quantity: qty });
    }
  }

  let discountAmount = 0;
  const appliedOffers: AppliedOffer[] = [];
  for (const { rule, quantity } of quantitiesByGroup.values()) {
    let remaining = quantity;
    const descendingTiers = [...rule.tiers].sort((a, b) => b.qty - a.qty);
    for (const tier of descendingTiers) {
      const count = Math.floor(remaining / tier.qty);
      if (count <= 0) continue;
      const saving = count * tier.saving;
      discountAmount += saving;
      remaining -= count * tier.qty;
      appliedOffers.push({ rule, bundles: count, saving });
    }
  }

  return { discountAmount, appliedOffers };
}
