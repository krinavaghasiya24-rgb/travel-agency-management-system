-- Data Quality Checks Report
-- Read-only checks for missing references, invalid values and inconsistencies.

WITH issues AS (

    -- Booking references
    SELECT 'Booking: missing customer' AS check_name,
           'HIGH' AS severity,
           b.id AS record_id,
           'Customer does not exist' AS issue
    FROM bookings b
    WHERE NOT EXISTS (
        SELECT 1 FROM customers c WHERE c.id = b.customer_id
    )

    UNION ALL

    SELECT 'Booking: missing departure', 'HIGH', b.id,
           'Departure does not exist'
    FROM bookings b
    WHERE NOT EXISTS (
        SELECT 1 FROM departures d WHERE d.id = b.departure_id
    )

    UNION ALL

    SELECT 'Booking: missing agent', 'MEDIUM', b.id,
           'Assigned agent does not exist'
    FROM bookings b
    WHERE b.agent_id IS NOT NULL
      AND NOT EXISTS (
          SELECT 1 FROM agents a WHERE a.id = b.agent_id
      )

    -- Payment references and amounts
    UNION ALL

    SELECT 'Payment: missing booking', 'HIGH', p.id,
           'Booking does not exist'
    FROM payments p
    WHERE NOT EXISTS (
        SELECT 1 FROM bookings b WHERE b.id = p.booking_id
    )

    UNION ALL

    SELECT 'Payment: negative amount', 'HIGH', p.id,
           'Payment amount is negative'
    FROM payments p
    WHERE p.amount < 0

    -- Traveller records
    UNION ALL

    SELECT 'Traveller: missing booking', 'HIGH', t.id,
           'Booking does not exist'
    FROM booking_travellers t
    WHERE NOT EXISTS (
        SELECT 1 FROM bookings b WHERE b.id = t.booking_id
    )

    UNION ALL

    SELECT 'Traveller: invalid age', 'MEDIUM', t.id,
           'Age is negative or exceeds 120'
    FROM booking_travellers t
    WHERE t.age < 0 OR t.age > 120

    -- Review checks
    UNION ALL

    SELECT 'Review: missing booking', 'HIGH', r.id,
           'Booking does not exist'
    FROM reviews r
    WHERE NOT EXISTS (
        SELECT 1 FROM bookings b WHERE b.id = r.booking_id
    )

    UNION ALL

    SELECT 'Review: invalid rating', 'MEDIUM', r.id,
           'Rating must be between 1 and 5'
    FROM reviews r
    WHERE r.rating < 1 OR r.rating > 5

    -- Booking value checks
    UNION ALL

    SELECT 'Booking: invalid traveller count', 'MEDIUM', b.id,
           'Traveller count must be positive'
    FROM bookings b
    WHERE b.num_travellers <= 0

    UNION ALL

    SELECT 'Booking: negative total price', 'HIGH', b.id,
           'Total price is negative'
    FROM bookings b
    WHERE b.total_price < 0

    UNION ALL

    SELECT 'Booking: invalid discount', 'HIGH', b.id,
           'Discount is negative or exceeds total price'
    FROM bookings b
    WHERE b.discount_amount < 0
       OR b.discount_amount > b.total_price

    -- Departure capacity checks
    UNION ALL

    SELECT 'Departure: invalid capacity', 'HIGH', d.id,
           'Capacity must be positive'
    FROM departures d
    WHERE d.capacity <= 0

    UNION ALL

    SELECT 'Departure: invalid seats booked', 'HIGH', d.id,
           'Seats booked are negative or exceed capacity'
    FROM departures d
    WHERE d.seats_booked < 0
       OR d.seats_booked > d.capacity

    -- Package destination references
    UNION ALL

    SELECT 'Package destination: missing package', 'HIGH',
           pd.package_id, 'Package does not exist'
    FROM package_destinations pd
    WHERE NOT EXISTS (
        SELECT 1 FROM packages p WHERE p.id = pd.package_id
    )

    UNION ALL

    SELECT 'Package destination: missing destination', 'HIGH',
           pd.destination_id, 'Destination does not exist'
    FROM package_destinations pd
    WHERE NOT EXISTS (
        SELECT 1 FROM destinations d WHERE d.id = pd.destination_id
    )

    -- Vendor block dates
    UNION ALL

    SELECT 'Vendor block: invalid date range', 'MEDIUM', vb.id,
           'End date is earlier than start date'
    FROM vendor_blocks vb
    WHERE vb.end_date < vb.start_date

    -- Blank required text values
    UNION ALL

    SELECT 'Customer: blank name or email', 'MEDIUM', c.id,
           'Customer name or email is blank'
    FROM customers c
    WHERE BTRIM(c.name) = ''
       OR BTRIM(c.email) = ''

    UNION ALL

    SELECT 'Agent: blank name or email', 'MEDIUM', a.id,
           'Agent name or email is blank'
    FROM agents a
    WHERE BTRIM(a.name) = ''
       OR BTRIM(a.email) = ''
)

SELECT
    check_name,
    severity,
    COUNT(*) AS issue_count,
    ARRAY_AGG(record_id ORDER BY record_id)
        FILTER (WHERE record_id IS NOT NULL) AS affected_record_ids
FROM issues
GROUP BY check_name, severity

UNION ALL

SELECT
    'TOTAL DATA QUALITY ISSUES',
    'SUMMARY',
    COUNT(*),
    NULL
FROM issues

ORDER BY severity, check_name;