SELECT d.id, d.start_date, d.price_per_person, d.capacity - d.seats_booked AS seats_left
FROM bookings b
JOIN departures cur ON cur.id = b.departure_id
JOIN departures d ON d.package_id = cur.package_id
WHERE b.id = $1
  AND d.id <> cur.id
  AND d.start_date >= CURRENT_DATE
  AND d.capacity - d.seats_booked >= b.num_travellers
ORDER BY d.start_date;