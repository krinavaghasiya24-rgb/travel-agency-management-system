export type Role = "admin" | "manager" | "agent" | "customer";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentMethod = "card" | "upi" | "netbanking" | "cash";

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  user_id: number | null;
  created_at: string;
}

export interface Agent {
  id: number;
  name: string;
  email: string;
  manager_id: number | null;
  user_id: number | null;
}

export interface Destination {
  id: number;
  city: string;
  country: string;
  region: string;
}

export interface TravelPackage {
  id: number;
  name: string;
  duration_days: number;
  base_price: string;
  itinerary: Record<string, unknown>;
  created_at: string;
}

export interface PackageDestination {
  package_id: number;
  destination_id: number;
  day_number: number;
}

export interface Departure {
  id: number;
  package_id: number;
  start_date: string;
  capacity: number;
  seats_booked: number;
  price_per_person: string;
}

export interface Booking {
  id: number;
  customer_id: number;
  departure_id: number;
  agent_id: number | null;
  num_travellers: number;
  status: BookingStatus;
  total_price: string;
  booked_at: string;
}

export interface BookingTraveller {
  id: number;
  booking_id: number;
  traveller_name: string;
  age: number;
}

export interface Payment {
  id: number;
  booking_id: number;
  amount: string;
  method: PaymentMethod;
  gateway_ref: string | null;
  paid_at: string;
}

export interface Review {
  id: number;
  booking_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface AuditLogEntry {
  id: number;
  table_name: string;
  row_id: number;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  changed_at: string;
}

export interface User {
  id: number;
  email: string;
  role: Role;
  created_at: string;
}

export type Availability = "Open" | "Almost full" | "Full";

export interface BookingListRow {
  id: number;
  customer_name: string;
  package_name: string;
  agent_name: string | null;
  start_date: string;
  num_travellers: number;
  status: BookingStatus;
  total_price: string;
  booked_at: string;
}

export interface Paginated<T> {
  rows: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PackageSummary {
  id: number;
  name: string;
  duration_days: number;
  base_price: string;
}

export interface PackageDestinationRow {
  id: number;
  city: string;
  country: string;
  day_number: number;
}

export interface DepartureRow {
  id: number;
  start_date: string;
  capacity: number;
  seats_booked: number;
  price_per_person: string;
  seats_left: number;
  availability: Availability;
}

export interface PackageDetail {
  package: TravelPackage;
  destinations: PackageDestinationRow[];
  departures: DepartureRow[];
}

export interface TravellerInput {
  traveller_name: string;
  age: number;
}

export interface CreateBookingRequest {
  customer_id: number;
  departure_id: number;
  agent_id: number | null;
  travellers: TravellerInput[];
}

export interface CreateBookingResponse {
  booking_id: number;
  total_price: string;
  seats_left: number;
}