SELECT v.id, v.kind, v.name, v.city, v.phone, v.email, v.rate, v.active,
       CASE
         WHEN $3::date IS NULL OR $4::date IS NULL THEN NULL
         ELSE NOT EXISTS (
           SELECT 1 FROM vendor_blocks b
           WHERE b.vendor_id = v.id AND b.start_date <= $4::date AND b.end_date >= $3::date
         )
       END AS available,
       (SELECT COUNT(*) FROM vendor_blocks b
        WHERE b.vendor_id = v.id AND b.end_date >= CURRENT_DATE) AS upcoming_blocks
FROM vendors v
WHERE ($1::text IS NULL OR v.kind = $1)
  AND ($2::text IS NULL OR v.city ILIKE '%' || $2 || '%')
ORDER BY v.kind, v.city, v.name;