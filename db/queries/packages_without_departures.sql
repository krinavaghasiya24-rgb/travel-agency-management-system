SELECT p.id, p.name, p.duration_days, p.base_price
FROM packages p
LEFT JOIN departures d ON d.package_id = p.id
WHERE d.id IS NULL
ORDER BY p.id;