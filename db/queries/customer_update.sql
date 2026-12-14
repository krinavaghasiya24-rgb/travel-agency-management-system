UPDATE customers
SET name = $2, email = $3, phone = $4, city = $5
WHERE id = $1
RETURNING id;