CREATE TABLE vendors (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('hotel', 'transport', 'guide')),
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  rate NUMERIC(10,2) NOT NULL CHECK (rate >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kind, name, city)
);

CREATE TABLE vendor_blocks (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  vendor_id BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  CHECK (end_date >= start_date)
);

CREATE INDEX idx_vendor_blocks_lookup ON vendor_blocks (vendor_id, start_date, end_date);

INSERT INTO vendors (kind, name, city, phone, email, rate) VALUES
  ('hotel', 'Sea Breeze Resort', 'Goa', '+91 98000 00001', 'seabreeze@example.com', 6500),
  ('hotel', 'Lake View Palace', 'Udaipur', '+91 98000 00002', 'lakeview@example.com', 9000),
  ('hotel', 'Snow Peak Lodge', 'Manali', '+91 98000 00003', 'snowpeak@example.com', 4800),
  ('transport', 'Coastal Cabs', 'Goa', '+91 98000 00004', 'coastal@example.com', 3200),
  ('transport', 'Himalayan Travels', 'Manali', '+91 98000 00005', 'himalayan@example.com', 4500),
  ('transport', 'Royal Coaches', 'Jaipur', '+91 98000 00006', 'royal@example.com', 5200),
  ('guide', 'Anita Verma', 'Jaipur', '+91 98000 00007', 'anita@example.com', 2500),
  ('guide', 'Rohit Nair', 'Kochi', '+91 98000 00008', 'rohit@example.com', 2200),
  ('guide', 'Tenzin Dorje', 'Leh', '+91 98000 00009', 'tenzin@example.com', 3000);

INSERT INTO vendor_blocks (vendor_id, start_date, end_date, note)
SELECT id, CURRENT_DATE + 5, CURRENT_DATE + 12, 'Fully booked'
FROM vendors WHERE name IN ('Sea Breeze Resort', 'Anita Verma');