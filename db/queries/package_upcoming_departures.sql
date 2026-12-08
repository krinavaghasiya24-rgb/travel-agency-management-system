SELECT id, start_date, capacity, seats_booked, price_per_person,
       capacity - seats_booked AS seats_left,
       CASE
         WHEN capacity - seats_booked = 0 THEN 'Full'
         WHEN capacity - seats_booked <= 5 THEN 'Almost full'
         ELSE 'Open'
       END AS availability
FROM departures
WHERE package_id = $1 AND start_date >= CURRENT_DATE
ORDER BY start_date;