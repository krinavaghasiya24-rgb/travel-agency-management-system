SELECT a.id, a.name, a.email, m.name AS manager_name,
       (SELECT COUNT(*) FROM bookings b WHERE b.agent_id = a.id) AS bookings
FROM agents a
LEFT JOIN agents m ON m.id = a.manager_id
ORDER BY a.id;