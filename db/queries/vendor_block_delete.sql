DELETE FROM vendor_blocks
WHERE id = $1
RETURNING id;