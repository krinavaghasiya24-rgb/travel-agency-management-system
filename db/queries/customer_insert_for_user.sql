INSERT INTO customers (name, email, phone, city, user_id)
VALUES ($1, $2, $3, $4, $5)
RETURNING id;