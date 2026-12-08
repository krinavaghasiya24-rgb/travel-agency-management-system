CREATE OR REPLACE FUNCTION fn_booking_price(p_departure_id BIGINT, p_travellers INT)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_price NUMERIC(10,2);
  v_discount NUMERIC(4,2) := 0;
BEGIN
  IF p_travellers < 1 THEN
    RAISE EXCEPTION 'Travellers must be at least 1';
  END IF;

  SELECT price_per_person INTO v_price FROM departures WHERE id = p_departure_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Departure % not found', p_departure_id;
  END IF;

  IF p_travellers >= 6 THEN
    v_discount := 0.10;
  ELSIF p_travellers >= 4 THEN
    v_discount := 0.05;
  END IF;

  RETURN ROUND(v_price * p_travellers * (1 - v_discount), 2);
END;
$$;