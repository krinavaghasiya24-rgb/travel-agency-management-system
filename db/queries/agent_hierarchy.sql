WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS depth, name AS path
  FROM agents
  WHERE manager_id IS NULL
  UNION ALL
  SELECT a.id, a.name, a.manager_id, c.depth + 1, c.path || ' > ' || a.name
  FROM agents a
  JOIN chain c ON a.manager_id = c.id
)
SELECT ch.id,
       ch.name,
       m.name AS manager_name,
       ch.depth,
       ch.path AS manager_chain
FROM chain ch
LEFT JOIN agents m ON m.id = ch.manager_id
ORDER BY ch.path;