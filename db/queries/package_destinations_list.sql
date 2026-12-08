SELECT d.id, d.city, d.country, pd.day_number
FROM package_destinations pd
JOIN destinations d ON d.id = pd.destination_id
WHERE pd.package_id = $1
ORDER BY pd.day_number;