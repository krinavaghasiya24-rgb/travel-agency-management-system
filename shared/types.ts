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

export interface BookingStatusChange {
  booking_id: number;
  status: BookingStatus;
}
export interface BookingSummaryRow {
  booking_id: number;
  booked_at: string;
  status: BookingStatus;
  num_travellers: number;
  total_price: string;
  customer_id: number;
  customer_name: string;
  customer_city: string | null;
  package_id: number;
  package_name: string;
  departure_id: number;
  start_date: string;
  agent_id: number | null;
  agent_name: string | null;
  amount_paid: string;
  balance_due: string;
}

export interface MonthlySalesRow {
  month: string;
  bookings: number;
  travellers: number;
  revenue: string;
}
export interface RevenueByDestinationRow {
  city: string;
  country: string;
  month: string;
  bookings: number;
  revenue: string;
}

export interface MonthlyGrowthRow {
  month: string;
  revenue: string;
  previous_revenue: string | null;
  growth_pct: string | null;
  running_total: string;
}

export interface AgentLeaderboardRow {
  month: string;
  agent_id: number;
  agent_name: string;
  bookings: number;
  revenue: string;
  rank_in_month: number;
}

export interface RepeatCustomerRate {
  customers_with_bookings: number;
  repeat_customers: number;
  repeat_rate_pct: string | null;
}

export interface FrequentCustomerRow {
  customer_id: number;
  customer_name: string;
  bookings: number;
  total_spent: string;
}

export interface PackageUtilisationRow {
  package_id: number;
  package_name: string;
  departures: number;
  total_capacity: number;
  seats_booked: number;
  utilisation_pct: string | null;
}

export interface DepartureUtilisationRow {
  departure_id: number;
  package_name: string;
  start_date: string;
  capacity: number;
  seats_booked: number;
  seats_left: number;
  utilisation_pct: string;
  availability: Availability;
}

export interface SeatUtilisationReport {
  by_package: PackageUtilisationRow[];
  by_departure: DepartureUtilisationRow[];
}

export interface PackageRatingRow {
  package_id: number;
  package_name: string;
  bookings: number;
  reviews: number;
  avg_rating: string | null;
}
export interface PackageSearchRow {
  id: number;
  name: string;
  duration_days: number;
  base_price: string;
  activities: string[];
}

export interface AgentHierarchyRow {
  id: number;
  name: string;
  manager_name: string | null;
  depth: number;
  manager_chain: string;
}

export interface PackageCardRow extends PackageSummary {
  destinations: string[];
  activities: string[] | null;
  avg_rating: string | null;
}
export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: Role;
  customer_id: number | null;
  agent_id: number | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface MyBookingRow {
  id: number;
  package_name: string;
  start_date: string;
  num_travellers: number;
  status: BookingStatus;
  total_price: string;
  booked_at: string;
}