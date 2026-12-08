SELECT id, name, duration_days, base_price, itinerary, created_at
FROM packages
WHERE id = $1;