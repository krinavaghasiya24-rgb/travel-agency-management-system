SELECT id, name, duration_days, base_price,
       itinerary -> 'activities' AS activities
FROM packages
WHERE itinerary @> jsonb_build_object('activities', jsonb_build_array(lower($1::text)))
ORDER BY name;