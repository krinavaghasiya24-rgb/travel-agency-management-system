INSERT INTO payments (booking_id, amount, method, gateway_ref)
VALUES ($1, $2, $3, $4)
RETURNING id, paid_at;