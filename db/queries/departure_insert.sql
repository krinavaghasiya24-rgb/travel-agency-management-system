INSERT INTO departures (package_id, start_date, capacity, price_per_person)
VALUES ($1, $2, $3, $4)
RETURNING id;