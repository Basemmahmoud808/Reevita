-- Add skincare category, Whitening Cream Sensitive Area product,
-- update active product prices, apply bundle offers server-side,
-- and restrict free shipping exclusively to orders containing whitening-cream-sensitive-area.

-- 1. Upsert skincare category
INSERT INTO public.categories (id, slug, name, name_ar, description, image_url, display_order, is_active)
VALUES (
    '22222222-0000-0000-0000-000000000007',
    'skincare',
    'Skincare',
    'العناية بالبشرة',
    'كريمات ومنتجات عناية وتفتيح لطيفة وآمنة لإشراقة وتوحيد لون البشرة.',
    '/images/products/whitening-cream-sensitive-area.webp',
    7,
    TRUE
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    name_ar = EXCLUDED.name_ar,
    description = EXCLUDED.description,
    image_url = EXCLUDED.image_url,
    display_order = EXCLUDED.display_order,
    is_active = TRUE;

-- 2. Upsert Whitening Cream Sensitive Area product
INSERT INTO public.products (
    id,
    category_id,
    slug,
    name,
    name_ar,
    short_description,
    short_description_ar,
    description,
    price,
    compare_at_price,
    benefits,
    ingredients,
    how_to_use,
    size,
    is_featured,
    is_active,
    is_in_collection
)
VALUES (
    '33333333-0000-0000-0000-000000000026',
    (SELECT id FROM public.categories WHERE slug = 'skincare'),
    'whitening-cream-sensitive-area',
    'REEVITA Whitening Cream Sensitive Area',
    'كريم تفتيح المناطق الحساسة',
    'A Touch of Pink — Whitening cream for sensitive areas (50 gm) with free shipping.',
    'تفتيح وتوحيد لون البشرة وتقليل التصبغات ونمو الشعر — شحن مجاني',
    'كريم تفتيح المناطق الحساسة (A Touch of Pink) بتركيبة لطيفة وغنية بالألفا أربيوتين والنياسيناميد وخلاصة عرق السوس وزيت السعد لتفتيح وتوحيد لون البشرة، تقليل التصبغات، وتقليل نمو الشعر بالمنطقة الحساسة مع ترطيب وتهدئة آمنة بفضل الزنك أكسيد والجلسرين والبانثينول وفيتامين E.',
    200.00,
    NULL,
    ARRAY[
        'تفتيح وتوحيد لون البشرة',
        'تقليل التصبغات',
        'تقليل نمو الشعر بالمنطقة الحساسة'
    ],
    'ألفا أربيوتين، نياسيناميد، خلاصة عرق السوس، زيت السعد، زنك أكسيد، جلسرين، بانثينول، وفيتامين E.',
    'تُوضع طبقة رقيقة على بشرة نظيفة وجافة في المنطقة الحساسة مع التدليك بلطف حتى تمام الامتصاص، مرة إلى مرتين يوميًا.',
    '50 جم',
    TRUE,
    TRUE,
    FALSE
)
ON CONFLICT (slug) DO UPDATE SET
    category_id = EXCLUDED.category_id,
    name = EXCLUDED.name,
    name_ar = EXCLUDED.name_ar,
    short_description = EXCLUDED.short_description,
    short_description_ar = EXCLUDED.short_description_ar,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    compare_at_price = EXCLUDED.compare_at_price,
    benefits = EXCLUDED.benefits,
    ingredients = EXCLUDED.ingredients,
    how_to_use = EXCLUDED.how_to_use,
    size = EXCLUDED.size,
    is_featured = EXCLUDED.is_featured,
    is_active = TRUE,
    is_in_collection = EXCLUDED.is_in_collection,
    updated_at = now();

-- 3. Ensure primary product image exists for Whitening Cream
INSERT INTO public.product_images (product_id, image_url, alt_text, display_order, is_primary)
SELECT p.id, '/images/products/whitening-cream-sensitive-area.webp', 'REEVITA Whitening Cream Sensitive Area', 1, TRUE
FROM public.products p
WHERE p.slug = 'whitening-cream-sensitive-area'
  AND NOT EXISTS (
      SELECT 1 FROM public.product_images pi
      WHERE pi.product_id = p.id AND pi.image_url = '/images/products/whitening-cream-sensitive-area.webp'
  );

-- 4. Ensure inventory row exists for Whitening Cream
INSERT INTO public.inventory (product_id, quantity_available, quantity_reserved, low_stock_threshold)
SELECT p.id, 100, 0, 5
FROM public.products p
WHERE p.slug = 'whitening-cream-sensitive-area'
ON CONFLICT (product_id) DO NOTHING;

-- 5. Update active product prices (do NOT modify inactive shampoo-aloe-vera test fixture)
UPDATE public.products SET price = 200.00, updated_at = now()
WHERE slug IN ('shampoo-blueberry', 'shampoo-bubble-gum', 'shampoo-dove');

UPDATE public.products SET price = 170.00, updated_at = now()
WHERE slug IN ('shower-gel-blueberry', 'shower-gel-bubble-gum', 'shower-gel-dove');

UPDATE public.products SET price = 300.00, updated_at = now()
WHERE slug IN ('body-butter-queen', 'body-butter-ruby-musk', 'body-butter-sexy');

UPDATE public.products SET price = 170.00, updated_at = now()
WHERE slug IN ('body-lotion-queen', 'body-lotion-ruby-musk', 'body-lotion-sexy');

UPDATE public.products SET price = 220.00, updated_at = now()
WHERE slug IN ('body-splash-queen', 'body-splash-ruby-musk', 'body-splash-sexy');

UPDATE public.products SET price = 150.00, updated_at = now()
WHERE slug IN ('body-splash-queen-120', 'body-splash-ruby-musk-120', 'body-splash-sexy-120');

UPDATE public.products SET price = 200.00, updated_at = now()
WHERE slug IN ('hair-mist-queen', 'hair-mist-ruby-musk', 'hair-mist-sexy');

-- 6. Replace place_order_with_gifts to enforce new multi-buy offers
--    and restrict free shipping exclusively to orders containing whitening-cream-sensitive-area.
CREATE OR REPLACE FUNCTION public.place_order_with_gifts(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_email TEXT,
    p_governorate_id UUID,
    p_city TEXT,
    p_address_line TEXT,
    p_landmark TEXT,
    p_order_notes TEXT,
    p_items JSONB,
    p_ip_address TEXT DEFAULT NULL,
    p_idempotency_key TEXT DEFAULT NULL,
    p_gift_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_result JSONB;
    v_order_id UUID;
    v_confirmation_token UUID;
    v_offer_discount NUMERIC(10, 2) := 0.00;
    v_shipping_cost NUMERIC(10, 2) := 0.00;
    v_has_whitening_cream BOOLEAN := FALSE;
    v_actual_shipping NUMERIC(10, 2) := 0.00;
    v_subtotal NUMERIC(10, 2) := 0.00;
    v_cod_fee NUMERIC(10, 2) := 0.00;
    v_total NUMERIC(10, 2) := 0.00;
BEGIN
    -- Delegate input validation, rate limiting, stock locking, and base order insertion to place_order.
    v_result := public.place_order(
        p_customer_name, p_customer_phone, p_customer_email, p_governorate_id,
        p_city, p_address_line, p_landmark, p_order_notes, p_items,
        p_ip_address, p_idempotency_key
    );
    v_order_id := (v_result->>'order_id')::UUID;

    SELECT confirmation_token
      INTO v_confirmation_token
    FROM public.orders
    WHERE id = v_order_id;

    IF COALESCE((v_result->>'is_duplicate')::BOOLEAN, FALSE) THEN
        RETURN v_result || jsonb_build_object(
            'confirmation_token', v_confirmation_token
        );
    END IF;

    -- Compute multi-buy bundle offer discounts across all items in the same line (supports mixed scents).
    WITH requested_items AS (
        SELECT
            prod.slug,
            SUM((item.value->>'quantity')::INTEGER) AS qty
        FROM jsonb_array_elements(COALESCE(p_items, '[]'::jsonb)) AS item(value)
        JOIN public.products AS prod ON prod.id = (item.value->>'product_id')::UUID
        GROUP BY prod.slug
    ),
    grouped_offers AS (
        SELECT
            CASE
                WHEN slug = 'whitening-cream-sensitive-area' THEN 'whitening-cream'
                WHEN slug LIKE 'shampoo-%' AND slug <> 'shampoo-aloe-vera' THEN 'shampoo'
                WHEN slug LIKE 'shower-gel-%' THEN 'shower-gel'
                WHEN slug LIKE 'body-butter-%' AND slug NOT LIKE '%-100' THEN 'body-butter-200'
                WHEN slug LIKE 'body-lotion-%' THEN 'body-lotion'
                WHEN slug LIKE 'body-splash-%' AND slug NOT LIKE '%-120' THEN 'body-splash-200'
                WHEN slug LIKE 'body-splash-%-120' THEN 'body-splash-120'
                WHEN slug LIKE 'hair-mist-%' THEN 'hair-mist'
                ELSE NULL
            END AS offer_group,
            SUM(qty) AS group_qty
        FROM requested_items
        GROUP BY offer_group
    )
    SELECT COALESCE(SUM(
        CASE offer_group
            WHEN 'whitening-cream' THEN FLOOR(group_qty / 3.0) * 200.00
            WHEN 'shampoo' THEN FLOOR(group_qty / 2.0) * 100.00
            WHEN 'shower-gel' THEN FLOOR(group_qty / 2.0) * 85.00
            WHEN 'body-butter-200' THEN FLOOR(group_qty / 2.0) * 200.00
            WHEN 'body-lotion' THEN FLOOR(group_qty / 2.0) * 40.00
            WHEN 'body-splash-200' THEN FLOOR(group_qty / 2.0) * 90.00
            WHEN 'body-splash-120' THEN FLOOR(group_qty / 2.0) * 50.00
            WHEN 'hair-mist' THEN FLOOR(group_qty / 2.0) * 100.00
            ELSE 0.00
        END
    ), 0.00)
      INTO v_offer_discount
    FROM grouped_offers
    WHERE offer_group IS NOT NULL;

    -- Free shipping applies strictly when the order includes Whitening Cream Sensitive Area.
    SELECT EXISTS (
        SELECT 1
        FROM jsonb_array_elements(COALESCE(p_items, '[]'::jsonb)) AS item(value)
        JOIN public.products AS prod ON prod.id = (item.value->>'product_id')::UUID
        WHERE prod.slug = 'whitening-cream-sensitive-area'
    )
      INTO v_has_whitening_cream;

    SELECT sr.shipping_cost
      INTO v_shipping_cost
    FROM public.shipping_rates sr
    WHERE sr.governorate_id = p_governorate_id AND sr.is_active = TRUE;

    v_actual_shipping := CASE
        WHEN v_has_whitening_cream THEN 0.00
        ELSE COALESCE(v_shipping_cost, (v_result->>'shipping_fee')::NUMERIC)
    END;

    v_subtotal := (v_result->>'subtotal')::NUMERIC;
    v_cod_fee := COALESCE((v_result->>'cod_fee')::NUMERIC, 0.00);
    v_total := GREATEST(0.00, v_subtotal - v_offer_discount + v_actual_shipping + v_cod_fee);

    UPDATE public.orders
    SET discount_amount = v_offer_discount,
        shipping_fee = v_actual_shipping,
        total = v_total
    WHERE id = v_order_id;

    RETURN v_result || jsonb_build_object(
        'discount_amount', v_offer_discount,
        'shipping_fee', v_actual_shipping,
        'total', v_total,
        'gift_discount_amount', 0.00,
        'confirmation_token', v_confirmation_token
    );
END;
$$;

REVOKE ALL ON FUNCTION public.place_order_with_gifts(
    TEXT, TEXT, TEXT, UUID, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, JSONB
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order_with_gifts(
    TEXT, TEXT, TEXT, UUID, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, JSONB
) TO anon, authenticated, service_role;
