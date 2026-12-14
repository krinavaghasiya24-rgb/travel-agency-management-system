DELETE FROM coupons
WHERE id = $1
  AND NOT EXISTS (SELECT 1 FROM bookings WHERE coupon_id = $1)
RETURNING id;