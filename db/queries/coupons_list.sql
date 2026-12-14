SELECT c.id, c.code, c.description, c.kind, c.value, c.min_amount, c.max_uses,
       c.expires_on, c.active, c.show_on_site, c.created_at,
       (SELECT COUNT(*) FROM bookings b WHERE b.coupon_id = c.id AND b.status <> 'cancelled') AS uses
FROM coupons c
ORDER BY c.id DESC;