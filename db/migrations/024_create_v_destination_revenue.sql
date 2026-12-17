
CREATE VIEW v_destination_revenue AS
SELECT
    d.id AS destination_id,
    d.city AS destination_name,
    COUNT(DISTINCT b.id) AS total_bookings,
    COALESCE(SUM(b.total_price), 0) AS total_revenue
FROM destinations d
LEFT JOIN package_destinations pd
    ON pd.destination_id = d.id
LEFT JOIN packages p
    ON p.id = pd.package_id
LEFT JOIN departures dep
    ON dep.package_id = p.id
LEFT JOIN bookings b
    ON b.departure_id = dep.id
    AND b.status IN ('confirmed', 'completed')
GROUP BY d.id, d.city;
