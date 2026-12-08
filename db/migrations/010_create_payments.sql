CREATE TABLE payments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL CHECK (method IN ('card', 'upi', 'netbanking', 'cash')),
  gateway_ref TEXT,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
);