CREATE OR REPLACE FUNCTION fn_review_requires_completed()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM bookings WHERE id = NEW.booking_id AND status = 'completed'
  ) THEN
    RAISE EXCEPTION 'Only a completed booking can be reviewed' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_reviews_completed_only
BEFORE INSERT ON reviews
FOR EACH ROW
EXECUTE FUNCTION fn_review_requires_completed();

CREATE INDEX idx_reviews_created ON reviews (created_at DESC);