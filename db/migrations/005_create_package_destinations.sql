CREATE TABLE package_destinations (
  package_id BIGINT NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  destination_id BIGINT NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
  day_number INT NOT NULL CHECK (day_number > 0),
  PRIMARY KEY (package_id, destination_id)
);