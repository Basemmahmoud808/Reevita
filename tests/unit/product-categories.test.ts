import test from "node:test";
import assert from "node:assert/strict";
import { categories, featuredCollections, staticProducts } from "@/lib/catalog";
import { calculateProductOfferDiscount, cartHasFreeShippingProduct } from "@/lib/promotions";

test("catalog exposes exactly seven product categories", () => {
  assert.deepEqual(categories.map((category) => category.nameEn).sort(), [
    "Shampoo",
    "Body Lotion",
    "Body Butter",
    "Body Splash",
    "Hair Mist",
    "Shower Gel",
    "Skincare",
  ].sort());
});

test("every static product belongs to one known category", () => {
  const knownSlugs = new Set(categories.map((category) => category.slug));
  assert.equal(new Set(staticProducts.map((product) => product.id)).size, staticProducts.length);
  assert.ok(staticProducts.every((product) => knownSlugs.has(product.categorySlug)));
  assert.deepEqual(
    Object.fromEntries(categories.map((category) => [category.slug, staticProducts.filter((product) => product.categorySlug === category.slug).length])),
    { shampoo: 3, "body-lotion": 3, "body-butter": 6, "body-splash": 6, "hair-mist": 3, "shower-gel": 3, skincare: 1 },
  );
});

test("featured bundle membership and totals match verified catalog data", () => {
  const productsById = new Map(staticProducts.map((product) => [product.id, product]));
  const bundles = new Map(featuredCollections.map((collection) => [collection.slug, collection]));

  const softGlow = bundles.get("soft-glow-bundle");
  assert.ok(softGlow);
  assert.equal(softGlow.productIds?.length, 9);
  assert.equal(softGlow.purchaseReady, true);
  assert.deepEqual(softGlow.missingProducts ?? [], []);

  const completeCare = bundles.get("complete-care-bundle");
  assert.ok(completeCare);
  assert.equal(completeCare.purchaseReady, true);
  assert.deepEqual(completeCare.missingProducts ?? [], []);
  assert.equal(completeCare.productIds?.length, 17);
  assert.equal(completeCare.productIds?.reduce((total, id) => total + (productsById.get(id)?.price ?? 0), 0), 3580);

  const hairCare = bundles.get("hair-care-duo-bundle");
  assert.ok(hairCare);
  assert.equal(featuredCollections.filter((collection) => collection.slug === "hair-care-duo-bundle").length, 1);
  assert.equal(hairCare.nameEn, "Hair Care Duo bundle");
  assert.equal(hairCare.image, "/images/curated-collections/hair-care-duo-bundle/set-04.jpg");
  assert.equal(hairCare.isPublished, true);
  assert.equal(hairCare.purchaseReady, true);
  assert.deepEqual(hairCare.productIds?.map((id) => productsById.get(id)?.slug), [
    "shampoo-dove",
    "hair-mist-queen",
    "shampoo-blueberry",
    "hair-mist-ruby-musk",
    "shampoo-bubble-gum",
    "hair-mist-sexy",
  ]);
  assert.equal(hairCare.productIds?.reduce((total, id) => total + (productsById.get(id)?.price ?? 0), 0), 1200);
});

test("multi-buy product offers and Whitening Cream free shipping rules calculate accurately", () => {
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 1 }]).discountAmount, 0);
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 2 }]).discountAmount, 110);
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 3 }]).discountAmount, 260);
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 4 }]).discountAmount, 260);
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 5 }]).discountAmount, 370);
  assert.equal(calculateProductOfferDiscount([{ slug: "whitening-cream-sensitive-area", quantity: 6 }]).discountAmount, 520);
  assert.equal(calculateProductOfferDiscount([{ slug: "shampoo-dove", quantity: 1 }, { slug: "shampoo-blueberry", quantity: 1 }]).discountAmount, 100);
  assert.equal(calculateProductOfferDiscount([{ slug: "shower-gel-dove", quantity: 2 }]).discountAmount, 85);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-butter-queen", quantity: 2 }]).discountAmount, 200);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-butter-queen-100", quantity: 2 }]).discountAmount, 100);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-butter-queen-100", quantity: 1 }, { slug: "body-butter-sexy-100", quantity: 1 }]).discountAmount, 100);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-lotion-sexy", quantity: 2 }]).discountAmount, 40);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-splash-queen", quantity: 2 }]).discountAmount, 90);
  assert.equal(calculateProductOfferDiscount([{ slug: "body-splash-queen-120", quantity: 2 }]).discountAmount, 50);
  assert.equal(calculateProductOfferDiscount([{ slug: "hair-mist-ruby-musk", quantity: 2 }]).discountAmount, 100);

  assert.equal(cartHasFreeShippingProduct([{ slug: "whitening-cream-sensitive-area" }]), true);
  assert.equal(cartHasFreeShippingProduct([{ slug: "shampoo-dove" }, { slug: "body-butter-queen" }]), false);
});
