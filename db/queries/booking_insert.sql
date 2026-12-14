INSERT INTO bookings (customer_id, departure_id, agent_id, num_travellers, status,
                      total_price, coupon_id, discount_amount)
VALUES ($1, $2, $3, $4, 'pending', $5::numeric - $7::numeric, $6, $7::numeric)
RETURNING id, total_price;