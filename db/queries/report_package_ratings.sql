SELECT p.id AS package_id,
       p.name AS package_name,
       COUNT(DISTINCT b.id) FILTER (WHERE b.status <> 'cancelled') AS bookings,
       COUNT(r.id) AS reviews,
       ROUND(AVG(r.rating), 2) AS avg_rating
FROM packages p
LEFT JOIN departures d ON d.package_id = p.id
LEFT JOIN bookings b ON b.departure_id = d.id
LEFT JOIN reviews r ON r.booking_id = b.id
GROUP BY p.id, p.name
ORDER BY avg_rating DESC NULLS LAST, p.id;