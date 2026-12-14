UPDATE bookings
SET departure_id = $2, total_price = $3
WHERE id = $1;