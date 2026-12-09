CREATE INDEX idx_bookings_status ON bookings (status);
CREATE INDEX idx_bookings_departure_id ON bookings (departure_id);
CREATE INDEX idx_bookings_customer_id ON bookings (customer_id);
CREATE INDEX idx_bookings_agent_id ON bookings (agent_id);
CREATE INDEX idx_bookings_booked_at ON bookings (booked_at);
CREATE INDEX idx_departures_package_start ON departures (package_id, start_date);
CREATE INDEX idx_departures_start_date ON departures (start_date);
CREATE INDEX idx_payments_booking_id ON payments (booking_id);
CREATE INDEX idx_package_destinations_destination ON package_destinations (destination_id);