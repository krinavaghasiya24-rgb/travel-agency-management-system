SELECT d.id AS departure_id,
       d.price_per_person,
       d.capacity - d.seats_booked AS seats_left,
       (d.start_date >= CURRENT_DATE) AS bookable,
       ROUND(d.price_per_person * $2::int, 2) AS full_price,
       ROUND(d.price_per_person * $2::int, 2) - fn_booking_price(d.id, $2::int) AS discount,
       fn_booking_price(d.id, $2::int) AS total_price
FROM departures d
WHERE d.id = $1;