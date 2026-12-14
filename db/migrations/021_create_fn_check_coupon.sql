CREATE OR REPLACE FUNCTION fn_check_coupon(p_code TEXT, p_amount NUMERIC, p_lock BOOLEAN DEFAULT FALSE)
RETURNS TABLE (coupon_id BIGINT, discount NUMERIC, message TEXT)
LANGUAGE plpgsql
AS $$
DECLARE
  c coupons%ROWTYPE;
  v_discount NUMERIC;
  v_uses INT;
BEGIN
  IF p_lock THEN
    SELECT * INTO c FROM coupons WHERE coupons.code = upper(trim(p_code)) FOR UPDATE;
  ELSE
    SELECT * INTO c FROM coupons WHERE coupons.code = upper(trim(p_code));
  END IF;

  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::BIGINT, 0::NUMERIC, 'That coupon code does not exist'::TEXT;
    RETURN;
  END IF;

  IF NOT c.active THEN
    RETURN QUERY SELECT NULL::BIGINT, 0::NUMERIC, 'This coupon is not active'::TEXT;
    RETURN;
  END IF;

  IF c.expires_on IS NOT NULL AND CURRENT_DATE > c.expires_on THEN
    RETURN QUERY SELECT NULL::BIGINT, 0::NUMERIC, 'This coupon has expired'::TEXT;
    RETURN;
  END IF;

  IF c.max_uses IS NOT NULL THEN
    SELECT COUNT(*) INTO v_uses FROM bookings b WHERE b.coupon_id = c.id AND b.status <> 'cancelled';
    IF v_uses >= c.max_uses THEN
      RETURN QUERY SELECT NULL::BIGINT, 0::NUMERIC, 'This coupon has been fully used'::TEXT;
      RETURN;
    END IF;
  END IF;

  IF c.min_amount > p_amount THEN
    RETURN QUERY SELECT NULL::BIGINT, 0::NUMERIC,
      ('This coupon needs a booking of at least ₹' || (c.min_amount::int)::text)::TEXT;
    RETURN;
  END IF;

  IF c.kind = 'percent' THEN
    v_discount := ROUND(p_amount * c.value / 100, 2);
  ELSE
    v_discount := c.value;
  END IF;

  RETURN QUERY SELECT c.id, LEAST(v_discount, p_amount), 'Coupon applied'::TEXT;
END;
$$;