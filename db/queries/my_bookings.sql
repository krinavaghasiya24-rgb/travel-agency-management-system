SELECT b.id, p.name AS package_name, dep.start_date, b.num_travellers,
       b.status, b.total_price, b.booked_at,
       EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id) AS reviewed
FROM bookings b
JOIN departures dep ON dep.id = b.departure_id
JOIN packages p ON p.id = dep.package_id
WHERE b.customer_id = $1
ORDER BY b.booked_at DESC;