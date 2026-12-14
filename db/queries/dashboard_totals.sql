SELECT
  (SELECT COUNT(*) FROM bookings WHERE status <> 'cancelled') AS bookings,
  (SELECT COUNT(*) FROM bookings WHERE status = 'pending') AS pending,
  (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status IN ('confirmed', 'completed')) AS revenue,
  (SELECT COALESCE(SUM(amount), 0) FROM payments) AS collected,
  (SELECT COUNT(*) FROM enquiries WHERE status = 'new') AS new_enquiries,
  (SELECT COUNT(*) FROM customers) AS customers;