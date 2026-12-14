SELECT b.customer_id, b.status,
       b.total_price - COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.booking_id = b.id), 0) AS balance
FROM bookings b
WHERE b.id = $1
FOR UPDATE OF b;