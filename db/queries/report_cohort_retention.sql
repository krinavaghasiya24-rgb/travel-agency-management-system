-- Customer cohort retention by first confirmed booking month

WITH first_booking AS (
    SELECT
        customer_id,
        DATE_TRUNC('month', MIN(booked_at))::date AS cohort_month
    FROM bookings
    WHERE status IN ('confirmed', 'completed')
    GROUP BY customer_id
),
activity AS (
    SELECT DISTINCT
        customer_id,
        DATE_TRUNC('month', booked_at)::date AS activity_month
    FROM bookings
    WHERE status IN ('confirmed', 'completed')
),
cohort_data AS (
    SELECT
        f.cohort_month,
        a.activity_month,
        (
            EXTRACT(YEAR FROM AGE(a.activity_month, f.cohort_month)) * 12
            + EXTRACT(MONTH FROM AGE(a.activity_month, f.cohort_month))
        )::integer AS month_number,
        COUNT(DISTINCT f.customer_id) AS retained_customers
    FROM first_booking f
    JOIN activity a ON a.customer_id = f.customer_id
    WHERE a.activity_month >= f.cohort_month
    GROUP BY f.cohort_month, a.activity_month
),
cohort_sizes AS (
    SELECT cohort_month, COUNT(*) AS cohort_size
    FROM first_booking
    GROUP BY cohort_month
)
SELECT
    c.cohort_month,
    c.month_number,
    s.cohort_size,
    c.retained_customers,
    ROUND(100.0 * c.retained_customers / s.cohort_size, 2)
        AS retention_percentage
FROM cohort_data c
JOIN cohort_sizes s USING (cohort_month)
ORDER BY c.cohort_month, c.month_number;