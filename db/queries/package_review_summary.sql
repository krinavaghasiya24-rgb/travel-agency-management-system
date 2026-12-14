SELECT COUNT(*) AS reviews,
       ROUND(AVG(r.rating), 1) AS avg_rating,
       COUNT(*) FILTER (WHERE r.rating = 5) AS five,
       COUNT(*) FILTER (WHERE r.rating = 4) AS four,
       COUNT(*) FILTER (WHERE r.rating = 3) AS three,
       COUNT(*) FILTER (WHERE r.rating = 2) AS two,
       COUNT(*) FILTER (WHERE r.rating = 1) AS one
FROM reviews r
JOIN bookings b ON b.id = r.booking_id
JOIN departures d ON d.id = b.departure_id
WHERE d.package_id = $1;