INSERT INTO enquiries (kind, name, email, phone, message, details, customer_id)
VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
RETURNING id;