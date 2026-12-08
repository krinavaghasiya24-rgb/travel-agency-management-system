CREATE TABLE bookings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  departure_id BIGINT NOT NULL REFERENCES departures(id) ON DELETE RESTRICT,
  agent_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
  num_travellers INT NOT NULL CHECK (num_travellers > 0),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
  booked_at TIMESTAMPTZ NOT NULL DEFAULT now()
);