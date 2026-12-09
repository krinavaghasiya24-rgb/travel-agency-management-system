UPDATE bookings
SET status = $2
WHERE id = $1;