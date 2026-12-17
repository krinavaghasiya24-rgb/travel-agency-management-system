CREATE VIEW v_booking_summary AS
SELECT b.id AS booking_id,
       b.booked_at,
       b.status,
       b.num_travellers,
       b.total_price,
       c.id AS customer_id,
       c.name AS customer_name,
       c.city AS customer_city,
       p.id AS package_id,
       p.name AS package_name,
       dep.id AS departure_id,
       dep.start_date,
       a.id AS agent_id,
       a.name AS agent_name,
       COALESCE(pay.paid, 0) AS amount_paid,
       CASE WHEN b.status = 'cancelled' THEN 0
            ELSE b.total_price - COALESCE(pay.paid, 0) END AS balance_due
FROM bookings b
JOIN customers c ON c.id = b.customer_id
JOIN departures dep ON dep.id = b.departure_id
JOIN packages p ON p.id = dep.package_id
LEFT JOIN agents a ON a.id = b.agent_id
LEFT JOIN (
  SELECT booking_id, SUM(amount) AS paid
  FROM payments
  GROUP BY booking_id
) pay ON pay.booking_id = b.id;

CREATE MATERIALIZED VIEW mv_monthly_sales AS
SELECT date_trunc('month', b.booked_at)::date AS month,
       COUNT(*) AS bookings,
       SUM(b.num_travellers)::int AS travellers,
       SUM(b.total_price) AS revenue
FROM bookings b
WHERE b.status IN ('confirmed', 'completed')
GROUP BY 1;

CREATE UNIQUE INDEX idx_mv_monthly_sales_month ON mv_monthly_sales (month);

