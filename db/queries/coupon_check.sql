WITH q AS (
  SELECT fn_booking_price($1::bigint, $2::int) AS price
)
SELECT q.price AS price_before,
       c.coupon_id,
       c.discount,
       c.message,
       q.price - c.discount AS total_price
FROM q
CROSS JOIN LATERAL fn_check_coupon($3::text, q.price, FALSE) AS c;