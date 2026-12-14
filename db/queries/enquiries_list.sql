SELECT id, kind, name, email, phone, message, details, status, created_at
FROM enquiries
WHERE ($1::text IS NULL OR status = $1)
ORDER BY created_at DESC
LIMIT 200;