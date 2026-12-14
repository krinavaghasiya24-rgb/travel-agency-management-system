SELECT p.id, p.name, p.duration_days, p.base_price, p.itinerary,
       COALESCE(ARRAY_AGG(pd.destination_id::int ORDER BY pd.day_number)
                FILTER (WHERE pd.destination_id IS NOT NULL), ARRAY[]::int[]) AS destination_ids,
       (SELECT COUNT(*) FROM departures d WHERE d.package_id = p.id) AS departures
FROM packages p
LEFT JOIN package_destinations pd ON pd.package_id = p.id
GROUP BY p.id
ORDER BY p.id;