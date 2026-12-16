SELECT id, vendor_id, start_date, end_date, note
FROM vendor_blocks
WHERE vendor_id = $1
ORDER BY start_date;