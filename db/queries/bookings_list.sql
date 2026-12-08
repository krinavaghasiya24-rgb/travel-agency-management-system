SELECT b.id,
       c.name AS customer_name,
       p.name AS package_name,
       a.name AS agent_name,
       dep.start_date,
       b.num_travellers,
       b.status,
       b.total_price,
       b.booked_at,
       COUNT(*) OVER () AS total_count
FROM bookings b
JOIN customers c ON c.id = b.customer_id
JOIN departures dep ON dep.id = b.departure_id
JOIN packages p ON p.id = dep.package_id
LEFT JOIN agents a ON a.id = b.agent_id
WHERE ($1::text IS NULL OR b.status = $1)
  AND ($2::text IS NULL OR EXISTS (
        SELECT 1
        FROM package_destinations pd
        JOIN destinations d ON d.id = pd.destination_id
        WHERE pd.package_id = p.id AND d.city = $2))
  AND ($3::date IS NULL OR dep.start_date >= $3)
  AND ($4::date IS NULL OR dep.start_date <= $4)
  AND ($5::text IS NULL OR c.name ILIKE '%' || $5 || '%')
ORDER BY
  CASE WHEN $6::text = 'booked_at'     AND $7::text = 'asc'  THEN b.booked_at END ASC,
  CASE WHEN $6::text = 'booked_at'     AND $7::text = 'desc' THEN b.booked_at END DESC,
  CASE WHEN $6::text = 'total_price'   AND $7::text = 'asc'  THEN b.total_price END ASC,
  CASE WHEN $6::text = 'total_price'   AND $7::text = 'desc' THEN b.total_price END DESC,
  CASE WHEN $6::text = 'customer_name' AND $7::text = 'asc'  THEN c.name END ASC,
  CASE WHEN $6::text = 'customer_name' AND $7::text = 'desc' THEN c.name END DESC,
  b.id
LIMIT $8 OFFSET $9;