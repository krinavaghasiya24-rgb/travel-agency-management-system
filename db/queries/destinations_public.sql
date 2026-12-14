SELECT d.id, d.city, d.country, d.region,
       COUNT(DISTINCT pd.package_id)::int AS packages,
       MIN(p.base_price) AS from_price
FROM destinations d
LEFT JOIN package_destinations pd ON pd.destination_id = d.id
LEFT JOIN packages p ON p.id = pd.package_id
GROUP BY d.id
ORDER BY d.region, d.city;