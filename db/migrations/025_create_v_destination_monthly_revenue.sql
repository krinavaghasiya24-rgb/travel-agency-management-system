CREATE VIEW v_destination_monthly_revenue AS
SELECT
    d.id AS destination_id,
    d.city AS destination_name,
    DATE_TRUNC('month', b.booked_at)::date AS month,
    COUNT(DISTINCT b.id) AS total_bookings,
    SUM(b.total_price) AS total_revenue
FROM destinations d
JOIN package_destinations pd
    ON pd.destination_id = d.id
JOIN packages p
    ON p.id = pd.package_id
JOIN departures dep
    ON dep.package_id = p.id
JOIN bookings b
    ON b.departure_id = dep.id
WHERE b.status IN ('confirmed', 'completed')
GROUP BY
    d.id,
    d.city,
    DATE_TRUNC('month', b.booked_at)::date;
    