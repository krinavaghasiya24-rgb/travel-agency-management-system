CREATE VIEW v_package_cards AS
SELECT p.id, p.name, p.duration_days, p.base_price,
       COALESCE(ARRAY_AGG(d.city ORDER BY pd.day_number) FILTER (WHERE d.id IS NOT NULL), ARRAY[]::text[]) AS destinations,
       p.itinerary -> 'activities' AS activities,
       (SELECT ROUND(AVG(r.rating), 1)
        FROM reviews r
        JOIN bookings b ON b.id = r.booking_id
        JOIN departures dep ON dep.id = b.departure_id
        WHERE dep.package_id = p.id) AS avg_rating,
       CASE
         WHEN (p.itinerary -> 'activities') ?| ARRAY['beach', 'water sports', 'snorkelling', 'island hopping', 'sunset cruise', 'scuba diving']
           THEN 'Beach & islands'
         WHEN (p.itinerary -> 'activities') ?| ARRAY['skiing', 'trekking', 'paragliding', 'biking', 'hiking', 'lake camping']
           THEN 'Adventure'
         WHEN (p.itinerary -> 'activities') ?| ARRAY['fort tours', 'palace visit', 'temple tour', 'temple visits', 'museum tour', 'wine tasting', 'city walks', 'tea ceremony', 'monastery visit', 'camel safari']
           THEN 'Culture & heritage'
         ELSE 'City & leisure'
       END AS trip_type
FROM packages p
LEFT JOIN package_destinations pd ON pd.package_id = p.id
LEFT JOIN destinations d ON d.id = pd.destination_id
GROUP BY p.id;