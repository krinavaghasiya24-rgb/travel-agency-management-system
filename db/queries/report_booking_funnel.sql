-- Booking lifecycle funnel

WITH funnel AS (
    SELECT
        COUNT(*) AS total_bookings,
        COUNT(*) FILTER (
            WHERE status IN ('confirmed', 'completed')
        ) AS confirmed_bookings,
        COUNT(*) FILTER (
            WHERE status = 'completed'
        ) AS completed_bookings,
        COUNT(DISTINCT b.id) FILTER (
            WHERE EXISTS (
                SELECT 1
                FROM payments p
                WHERE p.booking_id = b.id
            )
        ) AS bookings_with_payments
    FROM bookings b
)
SELECT
    'All Bookings' AS funnel_stage,
    total_bookings AS booking_count,
    100.00 AS conversion_percentage
FROM funnel

UNION ALL

SELECT
    'Confirmed or Completed',
    confirmed_bookings,
    ROUND(100.0 * confirmed_bookings / NULLIF(total_bookings, 0), 2)
FROM funnel

UNION ALL

SELECT
    'Completed',
    completed_bookings,
    ROUND(100.0 * completed_bookings / NULLIF(total_bookings, 0), 2)
FROM funnel

UNION ALL

SELECT
    'Bookings with Payments',
    bookings_with_payments,
    ROUND(100.0 * bookings_with_payments / NULLIF(total_bookings, 0), 2)
FROM funnel;