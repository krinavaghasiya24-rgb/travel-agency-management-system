SELECT status, departure_id, num_travellers
FROM bookings
WHERE id = $1
FOR UPDATE;