SELECT id, booking_id, traveller_name, age
FROM booking_travellers
WHERE booking_id = $1
ORDER BY id;