-- Update Whitening Cream Sensitive Area price to 220 EGP with tiered pricing (1=220, 2=330, 3=400),
-- add second product image (Arabic ingredients infographic),
-- and add Body Butter 100g offer (1=200, 2=300).

-- 1. Update Whitening Cream price to 220.00
UPDATE public.products
SET price = 220.00,
    updated_at = now()
WHERE slug = 'whitening-cream-sensitive-area';

-- 2. Add infographic as second image for Whitening Cream
INSERT INTO public.product_images (product_id, image_url, alt_text, display_order, is_primary)
SELECT p.id, '/images/reevita-whitening-hero.webp', 'REEVITA Whitening Cream Sensitive Area — مكونات وفوائد الكريم', 2, FALSE
FROM public.products p
WHERE p.slug = 'whitening-cream-sensitive-area'
  AND NOT EXISTS (
      SELECT 1 FROM public.product_images pi
      WHERE pi.product_id = p.id AND pi.image_url = '/images/reevita-whitening-hero.webp'
  );

-- 3. Update place_order_with_gifts with Whitening Cream tiered pricing (220 / 330 / 400)
--    and Body Butter 100g bundle offer (2 for 300 EGP).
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
                WHEN slug LIKE 'body-butter-%' AND slug LIKE '%-100' THEN 'body-butter-100'
                WHEN slug LIKE 'body-butter-%' THEN 'body-butter-200'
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
            WHEN 'whitening-cream' THEN
                (FLOOR(group_qty / 3.0) * 260.00)
                + (CASE WHEN MOD(group_qty::INTEGER, 3) = 2 THEN 110.00 ELSE 0.00 END)
            WHEN 'shampoo' THEN FLOOR(group_qty / 2.0) * 100.00
            WHEN 'shower-gel' THEN FLOOR(group_qty / 2.0) * 85.00
            WHEN 'body-butter-200' THEN FLOOR(group_qty / 2.0) * 200.00
            WHEN 'body-butter-100' THEN FLOOR(group_qty / 2.0) * 100.00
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
