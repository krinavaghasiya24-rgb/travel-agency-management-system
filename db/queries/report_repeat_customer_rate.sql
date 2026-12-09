WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS n
  FROM bookings
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT COUNT(*) AS customers_with_bookings,
       COUNT(*) FILTER (WHERE n > 1) AS repeat_customers,
       ROUND(100.0 * COUNT(*) FILTER (WHERE n > 1) / NULLIF(COUNT(*), 0), 1) AS repeat_rate_pct
FROM per_customer;