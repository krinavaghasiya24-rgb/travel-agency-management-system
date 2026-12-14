SELECT b.customer_id, b.status,
       EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id) AS reviewed
FROM bookings b
WHERE b.id = $1;