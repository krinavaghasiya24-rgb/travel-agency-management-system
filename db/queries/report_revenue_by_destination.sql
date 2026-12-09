-- Revenue split equally across the destinations a package visits
WITH dest_count AS (
  SELECT package_id, COUNT(*) AS n
  FROM package_destinations
  GROUP BY package_id
),
shares AS (
  SELECT d.city,
         d.country,
         date_trunc('month', b.booked_at)::date AS month,
         b.total_price / dc.n AS share
  FROM bookings b
  JOIN departures dep ON dep.id = b.departure_id
  JOIN package_destinations pd ON pd.package_id = dep.package_id
  JOIN destinations d ON d.id = pd.destination_id
  JOIN dest_count dc ON dc.package_id = dep.package_id
  WHERE b.status IN ('confirmed', 'completed')
)
SELECT city, country, month,
       COUNT(*) AS bookings,
       ROUND(SUM(share), 2) AS revenue
FROM shares
GROUP BY city, country, month
ORDER BY month, revenue DESC;