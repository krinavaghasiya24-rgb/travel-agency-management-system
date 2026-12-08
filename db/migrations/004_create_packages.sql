CREATE TABLE packages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  duration_days INT NOT NULL CHECK (duration_days > 0),
  base_price NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
  itinerary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);