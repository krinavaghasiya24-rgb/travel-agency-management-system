INSERT INTO bookings (customer_id, departure_id, agent_id, num_travellers, status, total_price)
VALUES ($1, $2, $3, $4, 'pending', $5)
RETURNING id;