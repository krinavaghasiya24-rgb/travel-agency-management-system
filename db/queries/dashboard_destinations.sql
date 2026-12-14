SELECT d.city AS label, COUNT(DISTINCT b.id) AS bookings
FROM bookings b
JOIN departures dep ON dep.id = b.departure_id
JOIN package_destinations pd ON pd.package_id = dep.package_id
JOIN destinations d ON d.id = pd.destination_id
WHERE b.status <> 'cancelled'
GROUP BY d.city
ORDER BY bookings DESC, d.city
LIMIT 8;