SELECT booking_id AS id, customer_name, package_name, status, total_price,
       booked_at, amount_paid, balance_due
FROM v_booking_summary
ORDER BY booked_at DESC, booking_id DESC
LIMIT 6;