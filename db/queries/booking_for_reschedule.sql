SELECT b.status, b.departure_id, b.num_travellers, dep.package_id
FROM bookings b
JOIN departures dep ON dep.id = b.departure_id
WHERE b.id = $1
FOR UPDATE OF b;