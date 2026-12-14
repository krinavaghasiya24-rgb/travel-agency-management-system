CREATE TABLE coupons (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9]{3,20}$'),
  description TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL CHECK (kind IN ('percent', 'fixed')),
  value NUMERIC(10,2) NOT NULL CHECK (value > 0),
  min_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (min_amount >= 0),
  max_uses INT CHECK (max_uses IS NULL OR max_uses > 0),
  expires_on DATE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  show_on_site BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (kind <> 'percent' OR value <= 100)
);

ALTER TABLE bookings
  ADD COLUMN coupon_id BIGINT REFERENCES coupons(id) ON DELETE SET NULL,
  ADD COLUMN discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0);

CREATE INDEX idx_bookings_coupon_id ON bookings (coupon_id);

INSERT INTO coupons (code, description, kind, value, min_amount) VALUES
  ('WELCOME10', '10% off your first holiday', 'percent', 10, 0),
  ('SAVE2000', '₹2,000 off bookings above ₹30,000', 'fixed', 2000, 30000);