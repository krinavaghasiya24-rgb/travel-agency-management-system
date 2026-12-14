SELECT COALESCE(SUM(p.amount), 0) AS amount_paid,
       CASE WHEN b.status = 'cancelled' THEN 0
            ELSE b.total_price - COALESCE(SUM(p.amount), 0) END AS balance_due
FROM bookings b
LEFT JOIN payments p ON p.booking_id = b.id
WHERE b.id = $1
GROUP BY b.id;