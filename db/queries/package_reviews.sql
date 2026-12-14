SELECT r.id, r.rating, r.comment, r.created_at,
       split_part(c.name, ' ', 1) AS reviewer
FROM reviews r
JOIN bookings b ON b.id = r.booking_id
JOIN departures d ON d.id = b.departure_id
JOIN customers c ON c.id = b.customer_id
WHERE d.package_id = $1
ORDER BY r.created_at DESC, r.id DESC
LIMIT 20;