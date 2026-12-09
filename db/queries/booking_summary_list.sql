SELECT *, COUNT(*) OVER () AS total_count
FROM v_booking_summary
ORDER BY booked_at DESC
LIMIT $1 OFFSET $2;