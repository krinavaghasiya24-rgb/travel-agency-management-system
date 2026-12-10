CREATE INDEX idx_packages_itinerary ON packages USING GIN (itinerary jsonb_path_ops);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'analyst') THEN
    CREATE ROLE analyst LOGIN PASSWORD 'analyst_dev_password';
  END IF;
END
$$;

GRANT CONNECT ON DATABASE travel_agency TO analyst;
GRANT USAGE ON SCHEMA public TO analyst;
GRANT SELECT ON v_booking_summary, mv_monthly_sales TO analyst;