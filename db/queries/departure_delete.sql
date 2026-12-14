DELETE FROM departures
WHERE id = $1
RETURNING id;