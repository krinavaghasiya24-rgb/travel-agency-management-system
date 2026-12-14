INSERT INTO customers (name, email, phone, city)
VALUES ($1, $2, $3, $4)
RETURNING id;