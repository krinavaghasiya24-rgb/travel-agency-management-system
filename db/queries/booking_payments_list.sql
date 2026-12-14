SELECT id, booking_id, amount, method, gateway_ref, paid_at
FROM payments
WHERE booking_id = $1
ORDER BY paid_at, id;