-- 1. Actual confirmed and completed booking revenue
SELECT
    COUNT(*) AS total_bookings,
    SUM(total_price) AS actual_revenue
FROM bookings
WHERE status IN ('confirmed', 'completed');


-- 2. Total allocated destination revenue
SELECT
    SUM(total_bookings) AS destination_bookings,
    SUM(total_revenue) AS destination_revenue
FROM v_destination_revenue;


-- 3. Monthly destination revenue
SELECT
    month,
    SUM(total_bookings) AS monthly_bookings,
    SUM(total_revenue) AS monthly_revenue
FROM v_destination_monthly_revenue
GROUP BY month
ORDER BY month;


-- 4. Compare actual and allocated revenue
SELECT
    (SELECT SUM(total_price)
     FROM bookings
     WHERE status IN ('confirmed', 'completed')) AS actual_revenue,

    (SELECT SUM(total_revenue)
     FROM v_destination_revenue) AS allocated_revenue;