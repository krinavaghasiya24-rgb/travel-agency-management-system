-- Re-runnable: clears generated data (not users) and restarts ids at 1
TRUNCATE audit_log, reviews, payments, booking_travellers, bookings,
         departures, package_destinations, packages, destinations,
         agents, customers RESTART IDENTITY CASCADE;

SELECT setseed(0.42);  -- same "random" data every run

-- Helper name lists (temporary, vanish after the seed)
CREATE TEMP TABLE first_names AS
SELECT t.n, t.ord FROM unnest(ARRAY['Aarav','Vivaan','Aditya','Diya','Ananya','Isha','Rohan','Priya','Kavya','Neha','Rahul','Sneha','Arjun','Meera','Karan','Pooja','Vikram','Riya','Aman','Tanvi']) WITH ORDINALITY AS t(n, ord);

CREATE TEMP TABLE last_names AS
SELECT t.n, t.ord FROM unnest(ARRAY['Shah','Patel','Mehta','Sharma','Verma','Joshi','Desai','Singh','Kapoor','Nair','Iyer','Reddy','Gupta','Trivedi','Bhatt']) WITH ORDINALITY AS t(n, ord);

-- 300 customers
INSERT INTO customers (name, email, phone, city, created_at)
SELECT f.n || ' ' || l.n,
       lower(f.n || '.' || l.n || i) || '@example.com',
       '+91 9' || lpad(((i::bigint * 7919219) % 1000000000)::text, 9, '0'),
       (ARRAY['Ahmedabad','Mumbai','Delhi','Bengaluru','Pune','Surat','Jaipur','Chennai','Hyderabad','Kolkata'])[1 + (i % 10)],
       now() - make_interval(days => 30 + (i * 37) % 335)
FROM generate_series(1, 300) i
JOIN first_names f ON f.ord = 1 + (i % 20)
JOIN last_names l ON l.ord = 1 + ((i / 3) % 15)
ORDER BY i;

-- 10 agents with a manager hierarchy (1 head, 3 managers, 6 agents)
INSERT INTO agents (name, email, manager_id) VALUES
  ('Rajesh Khanna', 'rajesh.khanna@example.com', NULL);
INSERT INTO agents (name, email, manager_id) VALUES
  ('Sunita Rao', 'sunita.rao@example.com', 1),
  ('Amit Pandey', 'amit.pandey@example.com', 1),
  ('Deepa Menon', 'deepa.menon@example.com', 1);
INSERT INTO agents (name, email, manager_id) VALUES
  ('Nikhil Bose', 'nikhil.bose@example.com', 2),
  ('Farah Khan', 'farah.khan@example.com', 2),
  ('Gaurav Jain', 'gaurav.jain@example.com', 3),
  ('Hema Pillai', 'hema.pillai@example.com', 3),
  ('Imran Sheikh', 'imran.sheikh@example.com', 4),
  ('Jyoti Rawat', 'jyoti.rawat@example.com', 4);

-- 15 destinations
INSERT INTO destinations (city, country, region) VALUES
  ('Goa', 'India', 'Asia'), ('Jaipur', 'India', 'Asia'), ('Udaipur', 'India', 'Asia'),
  ('Manali', 'India', 'Asia'), ('Kochi', 'India', 'Asia'), ('Leh', 'India', 'Asia'),
  ('Bali', 'Indonesia', 'Asia'), ('Bangkok', 'Thailand', 'Asia'), ('Singapore', 'Singapore', 'Asia'),
  ('Male', 'Maldives', 'Asia'), ('Tokyo', 'Japan', 'Asia'), ('Dubai', 'UAE', 'Middle East'),
  ('Paris', 'France', 'Europe'), ('Rome', 'Italy', 'Europe'), ('Zurich', 'Switzerland', 'Europe');

-- 13 packages (the last one gets no departures, for the LEFT JOIN report)
INSERT INTO packages (name, duration_days, base_price, itinerary) VALUES
  ('Goa Beach Escape', 4, 18000, '{"activities":["beach","water sports","nightlife"],"inclusions":["hotel","breakfast"]}'),
  ('Royal Rajasthan', 6, 32000, '{"activities":["fort tours","camel safari","palace visit"],"inclusions":["hotel","breakfast","guide"]}'),
  ('Manali Snow Adventure', 5, 24000, '{"activities":["skiing","trekking","paragliding"],"inclusions":["hotel","meals","cab"]}'),
  ('Kerala Backwaters', 5, 28000, '{"activities":["houseboat","ayurveda spa","tea plantation visit"],"inclusions":["houseboat","meals"]}'),
  ('Bali Bliss', 6, 62000, '{"activities":["surfing","temple tour","scuba diving"],"inclusions":["resort","breakfast","airport transfer"]}'),
  ('Thailand Explorer', 7, 55000, '{"activities":["island hopping","street food tour","scuba diving"],"inclusions":["hotel","breakfast","flights"]}'),
  ('Dubai Getaway', 5, 70000, '{"activities":["desert safari","skyscraper tour","shopping"],"inclusions":["hotel","breakfast","visa"]}'),
  ('Singapore Family Fun', 4, 65000, '{"activities":["theme park","zoo","night safari"],"inclusions":["hotel","breakfast","park tickets"]}'),
  ('European Highlights', 10, 185000, '{"activities":["museum tour","wine tasting","city walks"],"inclusions":["hotels","breakfast","rail pass","visa"]}'),
  ('Swiss Alps Retreat', 7, 160000, '{"activities":["skiing","scenic train","hiking"],"inclusions":["hotel","breakfast","rail pass"]}'),
  ('Maldives Honeymoon', 5, 120000, '{"activities":["snorkelling","scuba diving","sunset cruise"],"inclusions":["water villa","meals","speedboat"]}'),
  ('Japan Cherry Blossom', 8, 150000, '{"activities":["temple visits","bullet train","tea ceremony"],"inclusions":["hotel","breakfast","rail pass"]}'),
  ('Ladakh Road Trip', 7, 38000, '{"activities":["biking","monastery visit","lake camping"],"inclusions":["camps","meals","permits"]}');

-- Which destinations each package visits, in visit order
INSERT INTO package_destinations (package_id, destination_id, day_number)
SELECT p.id, d.id, v.day
FROM (VALUES
  ('Goa Beach Escape','Goa',1), ('Royal Rajasthan','Jaipur',1), ('Royal Rajasthan','Udaipur',4),
  ('Manali Snow Adventure','Manali',1), ('Kerala Backwaters','Kochi',1), ('Bali Bliss','Bali',1),
  ('Thailand Explorer','Bangkok',1), ('Dubai Getaway','Dubai',1), ('Singapore Family Fun','Singapore',1),
  ('European Highlights','Paris',1), ('European Highlights','Rome',5), ('European Highlights','Zurich',8),
  ('Swiss Alps Retreat','Zurich',1), ('Maldives Honeymoon','Male',1), ('Japan Cherry Blossom','Tokyo',1),
  ('Ladakh Road Trip','Leh',1)
) AS v(pkg, city, day)
JOIN packages p ON p.name = v.pkg
JOIN destinations d ON d.city = v.city;

-- 120 departures: 10 per package (1-12), from ~10 months ago to ~2 months ahead
INSERT INTO departures (package_id, start_date, capacity, seats_booked, price_per_person)
SELECT ((d - 1) % 12) + 1,
       CURRENT_DATE - 300 + d * 3,
       100,
       0,
       ROUND(p.base_price * (0.90 + (d % 5) * 0.05), 2)
FROM generate_series(1, 120) d
JOIN packages p ON p.id = ((d - 1) % 12) + 1
ORDER BY d;

-- 1,200 bookings, 10 per departure (some customers book many times)
INSERT INTO bookings (customer_id, departure_id, agent_id, num_travellers, status, total_price, booked_at)
SELECT s.customer_id, s.departure_id, s.agent_id, s.n,
       CASE
         WHEN dep.start_date < CURRENT_DATE THEN
           CASE WHEN s.r < 0.88 THEN 'completed' ELSE 'cancelled' END
         ELSE
           CASE WHEN s.r < 0.15 THEN 'cancelled' WHEN s.r < 0.55 THEN 'pending' ELSE 'confirmed' END
       END,
       dep.price_per_person * s.n,
       LEAST(dep.start_date::timestamptz - make_interval(days => 5 + (s.r2 * 55)::int),
             now() - make_interval(days => (s.r3 * 20)::int))
FROM (
  SELECT ((b - 1) % 120) + 1 AS departure_id,
         1 + floor(300 * power(random(), 2))::int AS customer_id,
         CASE WHEN random() < 0.25 THEN NULL ELSE 1 + floor(10 * random())::int END AS agent_id,
         1 + floor(4 * random())::int AS n,
         random() AS r, random() AS r2, random() AS r3
  FROM generate_series(1, 1200) b
) s
JOIN departures dep ON dep.id = s.departure_id;

-- Seats taken = travellers on non-cancelled bookings
UPDATE departures d
SET seats_booked = s.seats
FROM (SELECT departure_id, SUM(num_travellers)::int AS seats
      FROM bookings WHERE status <> 'cancelled' GROUP BY departure_id) s
WHERE s.departure_id = d.id;

-- Capacity so that some departures are Full, some Almost full, most Open
UPDATE departures
SET capacity = GREATEST(seats_booked + CASE id % 3 WHEN 0 THEN 0 WHEN 1 THEN 3 ELSE 20 END, 10);

-- Travellers: first one is the customer, the rest are generated
INSERT INTO booking_travellers (booking_id, traveller_name, age)
SELECT b.id,
       CASE WHEN g = 1 THEN c.name
            ELSE (SELECT n FROM first_names WHERE ord = 1 + ((b.id + g) % 20)) || ' ' ||
                 (SELECT n FROM last_names WHERE ord = 1 + ((b.id * g) % 15))
       END,
       CASE WHEN g = 1 THEN 18 + (b.id % 47)::int ELSE 3 + ((b.id * g * 13) % 68)::int END
FROM bookings b
JOIN customers c ON c.id = b.customer_id
CROSS JOIN LATERAL generate_series(1, b.num_travellers) g;

-- Payments: confirmed/completed bookings pay in full; every 4th pays in two parts
INSERT INTO payments (booking_id, amount, method, gateway_ref, paid_at)
SELECT b.id,
       CASE WHEN b.id % 4 = 0 THEN ROUND(b.total_price / 2, 2) ELSE b.total_price END,
       (ARRAY['card','upi','netbanking','cash'])[1 + (b.id % 4)::int],
       'PAY' || lpad(b.id::text, 6, '0') || 'A',
       b.booked_at + interval '1 hour'
FROM bookings b
WHERE b.status IN ('confirmed', 'completed');

INSERT INTO payments (booking_id, amount, method, gateway_ref, paid_at)
SELECT b.id,
       b.total_price - ROUND(b.total_price / 2, 2),
       (ARRAY['card','upi','netbanking','cash'])[1 + ((b.id + 1) % 4)::int],
       'PAY' || lpad(b.id::text, 6, '0') || 'B',
       LEAST(b.booked_at + interval '10 days', now())
FROM bookings b
WHERE b.status IN ('confirmed', 'completed') AND b.id % 4 = 0;

-- Reviews: about 60% of completed bookings, mostly 4-5 stars
INSERT INTO reviews (booking_id, rating, comment, created_at)
SELECT x.id, x.rating,
       CASE x.rating
         WHEN 5 THEN 'Fantastic trip, well organised.'
         WHEN 4 THEN 'Very good, a few small delays.'
         WHEN 3 THEN 'Decent, but could be better.'
         WHEN 2 THEN 'Below expectations.'
         ELSE 'Disappointing experience.'
       END,
       LEAST(x.start_date::timestamptz + make_interval(days => x.duration_days + 1), now())
FROM (
  SELECT b.id, dep.start_date, p.duration_days,
         CASE WHEN q.r < 0.40 THEN 5 WHEN q.r < 0.70 THEN 4 WHEN q.r < 0.85 THEN 3 WHEN q.r < 0.95 THEN 2 ELSE 1 END AS rating,
         q.pick
  FROM bookings b
  JOIN departures dep ON dep.id = b.departure_id
  JOIN packages p ON p.id = dep.package_id
  CROSS JOIN LATERAL (SELECT random() AS r, random() AS pick) q
  WHERE b.status = 'completed'
) x
WHERE x.pick < 0.6;

ANALYZE;