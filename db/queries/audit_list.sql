SELECT id, table_name, row_id, old_value, new_value, changed_at,
       COUNT(*) OVER () AS total_count
FROM audit_log
ORDER BY changed_at DESC, id DESC
LIMIT $1 OFFSET $2;