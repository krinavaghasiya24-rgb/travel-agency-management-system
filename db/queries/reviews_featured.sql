SELECT r.id, r.rating, r.comment,
       split_part(c.name, ' ', 1) AS reviewer,
       p.name AS package_name
FROM reviews r
JOIN bookings b ON b.id = r.booking_id
JOIN customers c ON c.id = b.customer_id
JOIN departures d ON d.id = b.departure_id
JOIN packages p ON p.id = d.package_id
WHERE r.rating >= 4 AND r.comment IS NOT NULL AND length(r.comment) >= 5
ORDER BY r.created_at DESC, r.id DESC
LIMIT 3;