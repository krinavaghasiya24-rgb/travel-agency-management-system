INSERT INTO coupons (code, description, kind, value, min_amount, max_uses, expires_on, show_on_site)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING id;