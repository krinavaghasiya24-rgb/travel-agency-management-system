SELECT id, package_id, start_date, capacity, seats_booked, price_per_person
FROM departures
WHERE package_id = $1
ORDER BY start_date DESC;