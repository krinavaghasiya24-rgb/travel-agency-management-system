UPDATE packages
SET name = $2, duration_days = $3, base_price = $4, itinerary = $5::jsonb
WHERE id = $1
RETURNING id;