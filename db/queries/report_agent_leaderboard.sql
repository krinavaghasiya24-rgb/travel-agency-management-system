WITH agent_month AS (
  SELECT date_trunc('month', b.booked_at)::date AS month,
         a.id AS agent_id,
         a.name AS agent_name,
         COUNT(*) AS bookings,
         SUM(b.total_price) AS revenue
  FROM bookings b
  JOIN agents a ON a.id = b.agent_id
  WHERE b.status IN ('confirmed', 'completed')
  GROUP BY 1, a.id, a.name
)
SELECT month, agent_id, agent_name, bookings, revenue,
       RANK() OVER (PARTITION BY month ORDER BY revenue DESC) AS rank_in_month
FROM agent_month
ORDER BY month DESC, rank_in_month, agent_name;