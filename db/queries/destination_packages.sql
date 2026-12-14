SELECT *
FROM v_package_cards
WHERE id IN (SELECT package_id FROM package_destinations WHERE destination_id = $1)
ORDER BY id;