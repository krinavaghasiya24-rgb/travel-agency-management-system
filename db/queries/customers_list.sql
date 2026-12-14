SELECT c.id, c.name, c.email, c.phone, c.city, c.created_at,
       (SELECT COUNT(*) FROM bookings b WHERE b.customer_id = c.id) AS bookings,
       COUNT(*) OVER () AS total_count
FROM customers c
WHERE ($1::text IS NULL OR c.name ILIKE '%' || $1 || '%' OR c.email ILIKE '%' || $1 || '%')
ORDER BY c.id DESC
LIMIT $2 OFFSET $3;