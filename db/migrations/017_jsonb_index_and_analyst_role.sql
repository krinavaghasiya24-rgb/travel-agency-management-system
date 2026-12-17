
-- GIN index for package itinerary JSONB searches
CREATE INDEX IF NOT EXISTS idx_packages_itinerary
ON packages USING GIN (itinerary jsonb_path_ops);

-- Create analyst role without storing a password in the migration
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = 'analyst'
  ) THEN
    CREATE ROLE analyst LOGIN;
  END IF;
END
$$;

-- Grant analyst access
GRANT CONNECT ON DATABASE travel_agency TO analyst;
GRANT USAGE ON SCHEMA public TO analyst;
GRANT SELECT ON v_booking_summary, mv_monthly_sales TO analyst;
