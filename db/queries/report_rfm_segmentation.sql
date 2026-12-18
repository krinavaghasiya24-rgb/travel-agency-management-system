-- Recency, Frequency and Monetary analysis

WITH customer_rfm AS (
    SELECT
        customer_id,
        MAX(booked_at) AS last_booking,
        COUNT(*) AS frequency,
        SUM(total_price) AS monetary
    FROM bookings
    WHERE status IN ('confirmed', 'completed')
    GROUP BY customer_id
),
rfm AS (
    SELECT
        customer_id,
        (SELECT MAX(booked_at)::date FROM bookings)
            - last_booking::date AS recency_days,
        frequency,
        monetary
    FROM customer_rfm
),
scored AS (
    SELECT
        *,
        NTILE(5) OVER (ORDER BY recency_days DESC) AS r_score,
        NTILE(5) OVER (ORDER BY frequency ASC) AS f_score,
        NTILE(5) OVER (ORDER BY monetary ASC) AS m_score
    FROM rfm
)
SELECT
    c.id AS customer_id,
    c.name AS customer_name,
    s.recency_days,
    s.frequency,
    s.monetary,
    s.r_score,
    s.f_score,
    s.m_score,
    CASE
        WHEN s.r_score >= 4 AND s.f_score >= 4
            THEN 'Champions'
        WHEN s.f_score >= 4
            THEN 'Loyal Customers'
        WHEN s.r_score >= 4
            THEN 'Recent Customers'
        WHEN s.r_score <= 2 AND s.f_score <= 2
            THEN 'At Risk'
        ELSE 'Regular Customers'
    END AS customer_segment
FROM scored s
JOIN customers c ON c.id = s.customer_id
ORDER BY s.r_score DESC, s.f_score DESC, s.m_score DESC;