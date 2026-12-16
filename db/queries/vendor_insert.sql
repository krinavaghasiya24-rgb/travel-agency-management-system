INSERT INTO vendors (kind, name, city, phone, email, rate)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id;