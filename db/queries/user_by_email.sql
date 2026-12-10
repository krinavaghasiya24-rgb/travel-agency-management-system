SELECT u.id, u.email, u.password_hash, u.role,
       COALESCE(c.name, a.name, split_part(u.email, '@', 1)) AS name,
       c.id AS customer_id,
       a.id AS agent_id
FROM users u
LEFT JOIN customers c ON c.user_id = u.id
LEFT JOIN agents a ON a.user_id = u.id
WHERE u.email = $1;