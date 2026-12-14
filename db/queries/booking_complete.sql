UPDATE bookings b
SET status = 'completed'
FROM departures d
WHERE b.id = $1
  AND d.id = b.departure_id
  AND b.status = 'confirmed'
  AND d.start_date <= CURRENT_DATE
RETURNING b.id;