SELECT status AS label, COUNT(*) AS bookings
FROM bookings
GROUP BY status
ORDER BY bookings DESC;