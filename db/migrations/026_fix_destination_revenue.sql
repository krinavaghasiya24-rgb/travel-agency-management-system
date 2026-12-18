
-- Fix destination revenue double-counting
-- Allocate each booking's revenue equally
-- across all distinct destinations in its package.

CREATE OR REPLACE VIEW v_destination_revenue AS
WITH booking_allocations AS (
    SELECT
        b.id AS booking_id,
        pd.destination_id,
        b.total_price /
            COUNT(*) OVER (PARTITION BY b.id) AS allocated_revenue
    FROM bookings b
    JOIN departures dep
        ON dep.id = b.departure_id
    JOIN package_destinations pd
        ON pd.package_id = dep.package_id
    WHERE b.status IN ('confirmed', 'completed')
)
SELECT
    d.id AS destination_id,
    d.city AS destination_name,
    COUNT(ba.booking_id) AS total_bookings,
    COALESCE(SUM(ba.allocated_revenue), 0) AS total_revenue
FROM destinations d
LEFT JOIN booking_allocations ba
    ON ba.destination_id = d.id
GROUP BY d.id, d.city;


CREATE OR REPLACE VIEW v_destination_monthly_revenue AS
WITH booking_allocations AS (
    SELECT
        b.id AS booking_id,
        pd.destination_id,
        DATE_TRUNC('month', b.booked_at)::date AS month,
        b.total_price /
            COUNT(*) OVER (PARTITION BY b.id) AS allocated_revenue
    FROM bookings b
    JOIN departures dep
        ON dep.id = b.departure_id
    JOIN package_destinations pd
        ON pd.package_id = dep.package_id
    WHERE b.status IN ('confirmed', 'completed')
)
SELECT
    d.id AS destination_id,
    d.city AS destination_name,
    ba.month,
    COUNT(ba.booking_id) AS total_bookings,
    SUM(ba.allocated_revenue) AS total_revenue
FROM destinations d
JOIN booking_allocations ba
    ON ba.destination_id = d.id
GROUP BY
    d.id,
    d.city,
    ba.month;
