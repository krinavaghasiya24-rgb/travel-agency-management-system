SELECT d.id AS departure_id,
       p.name AS package_name,
       d.start_date,
       d.capacity,
       d.seats_booked,
       d.capacity - d.seats_booked AS seats_left,
       ROUND(100.0 * d.seats_booked / d.capacity, 1) AS utilisation_pct,
       CASE
         WHEN d.capacity - d.seats_booked = 0 THEN 'Full'
         WHEN d.capacity - d.seats_booked <= 5 THEN 'Almost full'
         ELSE 'Open'
       END AS availability
FROM departures d
JOIN packages p ON p.id = d.package_id
ORDER BY d.start_date DESC, d.id;