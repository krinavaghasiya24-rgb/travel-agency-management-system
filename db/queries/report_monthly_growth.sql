WITH monthly AS (
  SELECT date_trunc('month', booked_at)::date AS month,
         SUM(total_price) AS revenue
  FROM bookings
  WHERE status IN ('confirmed', 'completed')
  GROUP BY 1
),
with_prev AS (
  SELECT month,
         revenue,
         LAG(revenue) OVER (ORDER BY month) AS previous_revenue,
         SUM(revenue) OVER (ORDER BY month) AS running_total
  FROM monthly
)
SELECT month,
       revenue,
       previous_revenue,
       ROUND(100.0 * (revenue - previous_revenue) / NULLIF(previous_revenue, 0), 1) AS growth_pct,
       running_total
FROM with_prev
ORDER BY month;