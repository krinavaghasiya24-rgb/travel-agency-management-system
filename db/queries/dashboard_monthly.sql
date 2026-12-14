SELECT to_char(date_trunc('month', booked_at), 'Mon YY') AS label,
       date_trunc('month', booked_at)::date AS month,
       SUM(total_price) AS revenue
FROM bookings
WHERE status IN ('confirmed', 'completed')
  AND booked_at >= date_trunc('month', now()) - interval '11 months'
GROUP BY 1, 2
ORDER BY 2;