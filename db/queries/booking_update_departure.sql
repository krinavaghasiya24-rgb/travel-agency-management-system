UPDATE bookings
SET departure_id = $2,
    total_price = GREATEST($3::numeric - discount_amount, 0)
WHERE id = $1;