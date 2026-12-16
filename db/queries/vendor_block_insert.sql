INSERT INTO vendor_blocks (vendor_id, start_date, end_date, note)
VALUES ($1, $2, $3, $4)
RETURNING id;