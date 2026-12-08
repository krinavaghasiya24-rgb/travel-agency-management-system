UPDATE departures
SET seats_booked = seats_booked + $2
WHERE id = $1;