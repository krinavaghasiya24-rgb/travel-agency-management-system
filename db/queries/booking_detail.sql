SELECT b.id, b.customer_id, p.name AS package_name, p.duration_days,
       dep.start_date, b.num_travellers, b.status, b.total_price, b.booked_at
FROM bookings b
JOIN departures dep ON dep.id = b.departure_id
JOIN packages p ON p.id = dep.package_id
WHERE b.id = $1;