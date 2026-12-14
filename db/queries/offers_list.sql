SELECT c.code, c.description, c.kind, c.value, c.min_amount, c.expires_on
FROM coupons c
WHERE c.active AND c.show_on_site
  AND (c.expires_on IS NULL OR c.expires_on >= CURRENT_DATE)
  AND (c.max_uses IS NULL
       OR c.max_uses > (SELECT COUNT(*) FROM bookings b WHERE b.coupon_id = c.id AND b.status <> 'cancelled'))
ORDER BY c.created_at DESC, c.id DESC
LIMIT 4;