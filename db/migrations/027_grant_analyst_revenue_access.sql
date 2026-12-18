-- Grant analyst read access to destination revenue views

GRANT SELECT ON
    v_destination_revenue,
    v_destination_monthly_revenue
TO analyst;