SELECT c.id AS customer_id,
       c.name AS customer_name,
       COUNT(*) AS bookings,
       SUM(b.total_price) AS total_spent
FROM customers c
JOIN bookings b ON b.customer_id = c.id
WHERE b.status <> 'cancelled'
GROUP BY c.id, c.name
HAVING COUNT(*) > 3
ORDER BY bookings DESC, total_spent DESC
LIMIT 25;