SELECT p.id AS package_id,
       p.name AS package_name,
       COUNT(d.id) AS departures,
       COALESCE(SUM(d.capacity), 0) AS total_capacity,
       COALESCE(SUM(d.seats_booked), 0) AS seats_booked,
       ROUND(100.0 * COALESCE(SUM(d.seats_booked), 0) / NULLIF(SUM(d.capacity), 0), 1) AS utilisation_pct
FROM packages p
LEFT JOIN departures d ON d.package_id = p.id
GROUP BY p.id, p.name
ORDER BY utilisation_pct DESC NULLS LAST, p.id;