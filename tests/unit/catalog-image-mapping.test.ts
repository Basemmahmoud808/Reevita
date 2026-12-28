import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { staticProducts } from "@/lib/catalog";

test("static product images match the product packaging mapping", () => {
  for (const product of staticProducts) {
    const imageUrl = product.images[0]?.url;
    assert.ok(imageUrl, `${product.slug} must have an image`);
    assert.equal(existsSync(`public${imageUrl}`), true, `${product.slug} image asset exists on disk (${imageUrl})`);
  }

  assert.equal(staticProducts.length, 25);
  assert.equal(staticProducts.find((product) => product.slug === "body-butter-sexy")?.size, "200 جم");
  assert.equal(staticProducts.find((product) => product.slug === "body-butter-sexy-100")?.size, "100 جم");
  assert.equal(staticProducts.find((product) => product.slug === "body-butter-sexy")?.price, 300);
  assert.equal(staticProducts.find((product) => product.slug === "body-butter-sexy-100")?.price, 200);
  assert.equal(staticProducts.find((product) => product.slug === "shampoo-dove")?.price, 200);
  assert.equal(staticProducts.find((product) => product.slug === "shower-gel-dove")?.price, 170);
  assert.equal(staticProducts.find((product) => product.slug === "body-lotion-queen")?.price, 170);
  assert.equal(staticProducts.find((product) => product.slug === "body-splash-queen")?.price, 220);
  assert.equal(staticProducts.find((product) => product.slug === "body-splash-queen-120")?.price, 150);
  assert.equal(staticProducts.find((product) => product.slug === "hair-mist-queen")?.price, 200);
  assert.equal(staticProducts.find((product) => product.slug === "whitening-cream-sensitive-area")?.price, 220);
  assert.equal(staticProducts.find((product) => product.slug === "whitening-cream-sensitive-area")?.size, "50 جم");
  assert.equal(staticProducts.find((product) => product.slug === "whitening-cream-sensitive-area")?.images.length, 2);
  assert.equal(staticProducts.find((product) => product.slug === "shower-gel-dove")?.nameEn, "REEVITA Shower Gel");
});
