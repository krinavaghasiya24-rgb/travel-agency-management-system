INSERT INTO agents (name, email, manager_id)
VALUES ($1, $2, $3)
RETURNING id;