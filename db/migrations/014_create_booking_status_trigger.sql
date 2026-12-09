CREATE OR REPLACE FUNCTION fn_audit_booking_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO audit_log (table_name, row_id, old_value, new_value)
    VALUES (
      'bookings',
      NEW.id,
      jsonb_build_object('status', OLD.status),
      jsonb_build_object('status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_bookings_status_audit
AFTER UPDATE OF status ON bookings
FOR EACH ROW
EXECUTE FUNCTION fn_audit_booking_status();