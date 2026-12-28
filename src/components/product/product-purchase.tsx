"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, ShoppingBag, Star, Tag, Truck } from "lucide-react";
import { useCart, type AddableProduct } from "@/components/cart/cart-provider";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Price } from "@/components/ui/price";
import { brand } from "@/lib/catalog";
import { siteUrl } from "@/lib/env";
import { formatEGP } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { calculateProductOfferDiscount, getProductOfferRule } from "@/lib/promotions";

export function ProductPurchase({ product, rating = 0, reviews = 0 }: { product: AddableProduct; rating?: number; reviews?: number }) {
  const { addItem, openCart } = useCart();
  const { locale } = useI18n();
  const [quantity, setQuantity] = useState(1);
  const [selection, setSelection] = useState({ baseProductId: product.id, selectedProductId: product.id });
  const [added, setAdded] = useState(false);
  const options = product.sizeOptions.length > 0
    ? product.sizeOptions
    : [{ productId: product.id, slug: product.slug, size: product.size, price: product.price, compareAtPrice: product.compareAtPrice, stockStatus: product.stockStatus }];

  const selectedProductId = selection.baseProductId === product.id ? selection.selectedProductId : product.id;
  const selectedOption = options.find((option) => option.productId === selectedProductId) ?? options[0]!;
  const selectedProduct = {
    ...product,
    id: selectedOption.productId,
    slug: selectedOption.slug,
    size: selectedOption.size,
    price: selectedOption.price,
    compareAtPrice: selectedOption.compareAtPrice,
    stockStatus: selectedOption.stockStatus,
  };
  const outOfStock = selectedProduct.stockStatus === "out_of_stock";
  const offerRule = getProductOfferRule(selectedProduct.slug);
  const lineOffer = calculateProductOfferDiscount([{ slug: selectedProduct.slug, quantity }]);
  const rawLineTotal = selectedProduct.price * quantity;
  const lineTotal = Math.max(0, rawLineTotal - lineOffer.discountAmount);

  function handleAdd() {
    addItem(selectedProduct, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  const waMessage = `Hello REEVITA,\nI would like to order: ${product.nameEn} (${selectedProduct.size}) x ${quantity}\nProduct link: ${siteUrl}/products/${product.slug}`;

  return (
    <div className="space-y-5">
      <p className="product-detail-size">{selectedProduct.size}</p>

      <div className="product-detail-price-row">
        <Price price={selectedProduct.price} compareAtPrice={selectedProduct.compareAtPrice} size="detail" />
        {reviews > 0 && (
          <span className="product-detail-rating" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
            <span>{rating.toFixed(1)}</span>
            <Star className="size-4 fill-current" aria-hidden />
          </span>
        )}
      </div>
      <div className="product-detail-divider" aria-hidden />

      {offerRule && (
        <div className="rounded-2xl border border-[#ebc4d3] bg-[#fdf3f7] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#6e1b40]">
              <Tag className="size-3.5 shrink-0" aria-hidden />
              {locale === "ar" ? offerRule.labelAr : offerRule.labelEn}
            </p>
            {offerRule.freeShipping && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[0.65rem] font-bold text-white">
                <Truck className="size-3" aria-hidden />
                {locale === "ar" ? "شحن مجاني" : "Free Shipping"}
              </span>
            )}
          </div>
          <div className={`mt-3 grid gap-2 ${offerRule.tiers.length >= 2 ? "grid-cols-3" : "grid-cols-2"}`}>
            <button
              type="button"
              onClick={() => setQuantity(1)}
              aria-pressed={quantity === 1}
              className={`rounded-xl border px-2.5 py-2 text-start text-xs transition-colors ${
                quantity === 1
                  ? "border-[#82234d] bg-[#82234d] text-white"
                  : "border-[#ebc4d3] bg-white text-plum hover:border-[#82234d]/60"
              }`}
            >
              <span className="block font-bold">
                {locale === "ar" ? "1 قطعة" : "1 piece"}
              </span>
              <span className="mt-0.5 block opacity-90">{formatEGP(offerRule.singlePrice)}</span>
            </button>
            {offerRule.tiers.map((tier) => (
              <button
                key={tier.qty}
                type="button"
                onClick={() => setQuantity(tier.qty)}
                aria-pressed={quantity === tier.qty}
                className={`rounded-xl border px-2.5 py-2 text-start text-xs transition-colors ${
                  quantity === tier.qty
                    ? "border-[#82234d] bg-[#82234d] text-white"
                    : "border-[#ebc4d3] bg-white text-plum hover:border-[#82234d]/60"
                }`}
              >
                <span className="block font-bold">
                  {locale === "ar" ? `${tier.qty} قطع` : `${tier.qty} pieces`}
                </span>
                <span className="mt-0.5 block opacity-90">
                  {formatEGP(tier.price)}
                </span>
                <span className={`mt-0.5 block text-[0.65rem] font-semibold ${quantity === tier.qty ? "text-[#f5cfa0]" : "text-emerald-700"}`}>
                  {locale === "ar" ? `وفر ${formatEGP(tier.saving)}` : `Save ${formatEGP(tier.saving)}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {options.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-xs font-bold text-plum">Pack size</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => (
              <button
                key={option.productId}
                type="button"
                aria-pressed={selectedProductId === option.productId}
                onClick={() => setSelection({ baseProductId: product.id, selectedProductId: option.productId })}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${selectedProductId === option.productId ? "border-plum bg-plum text-white" : "border-line bg-white text-plum hover:border-gold-deep"}`}
              >
                {option.size}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={quantity} onChange={setQuantity} max={10} label="Quantity" />
        <span className="text-xs text-muted">
          {outOfStock ? "Currently unavailable" : selectedProduct.stockStatus === "low_stock" ? "Limited stock" : "In stock and ready to ship"}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="btn btn-primary flex-1"
        >
          {added ? <Check className="size-4" aria-hidden /> : <ShoppingBag className="size-4" aria-hidden />}
          {outOfStock ? "Temporarily out of stock" : added ? "Added to bag" : `Add to bag — ${formatEGP(lineTotal)}`}
        </button>
        <Link
          href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(waMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline"
        >
          <MessageCircle className="size-4" aria-hidden />
          Order on WhatsApp
        </Link>
      </div>

      <button
        type="button"
        onClick={openCart}
        className="text-xs font-bold text-muted underline-offset-4 transition-colors hover:text-plum hover:underline"
      >
        View your bag
      </button>
    </div>
  );
}
