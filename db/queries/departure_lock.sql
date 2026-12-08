SELECT capacity, seats_booked, (start_date >= CURRENT_DATE) AS bookable
FROM departures
WHERE id = $1
FOR UPDATE;