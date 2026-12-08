CREATE TABLE departures (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  package_id BIGINT NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0),
  seats_booked INT NOT NULL DEFAULT 0,
  price_per_person NUMERIC(10,2) NOT NULL CHECK (price_per_person >= 0),
  CHECK (seats_booked >= 0 AND seats_booked <= capacity)
);