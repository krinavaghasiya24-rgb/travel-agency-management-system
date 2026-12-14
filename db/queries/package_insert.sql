INSERT INTO packages (name, duration_days, base_price, itinerary)
VALUES ($1, $2, $3, $4::jsonb)
RETURNING id;