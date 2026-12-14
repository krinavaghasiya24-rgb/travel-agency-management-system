UPDATE departures
SET start_date = $2, capacity = $3::int, price_per_person = $4
WHERE id = $1 AND $3::int >= seats_booked
RETURNING id;