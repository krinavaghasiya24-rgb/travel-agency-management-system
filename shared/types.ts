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
export interface DepartureQuote {
  departure_id: number;
  price_per_person: string;
  seats_left: number;
  bookable: boolean;
  full_price: string;
  discount: string;
  total_price: string;
}

export interface BookingDetailRow {
  id: number;
  customer_id: number;
  package_name: string;
  duration_days: number;
  start_date: string;
  num_travellers: number;
  status: BookingStatus;
  total_price: string;
  booked_at: string;
}

export interface BookingDetail extends BookingDetailRow {
  travellers: BookingTraveller[];
}
export type EnquiryKind = "general" | "package" | "flight" | "hotel" | "cab" | "visa";
export type EnquiryStatus = "new" | "in_progress" | "resolved";

export interface CreateEnquiryRequest {
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  message: string;
  details: Record<string, string>;
}

export interface EnquiryRow {
  id: number;
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  details: Record<string, string>;
  status: EnquiryStatus;
  created_at: string;
}
export interface PayRequest {
  method: PaymentMethod;
}

export interface PayResponse {
  booking_id: number;
  payment_id: number;
  amount: string;
  status: BookingStatus;
  paid_at: string;
}

export interface BookingReceipt extends BookingDetail {
  payments: Payment[];
  amount_paid: string;
  balance_due: string;
}
export interface DestinationOption {
  id: number;
  city: string;
  country: string;
}

export interface PackageInput {
  name: string;
  duration_days: number;
  base_price: number;
  activities: string[];
  inclusions: string[];
  destination_ids: number[];
}

export interface ManagedPackage {
  id: number;
  name: string;
  duration_days: number;
  base_price: string;
  itinerary: Record<string, unknown>;
  destination_ids: number[];
  departures: number;
}

export interface DepartureInput {
  package_id: number;
  start_date: string;
  capacity: number;
  price_per_person: number;
}

export interface ManagedDeparture {
  id: number;
  package_id: number;
  start_date: string;
  capacity: number;
  seats_booked: number;
  price_per_person: string;
}
export interface RescheduleOption {
  id: number;
  start_date: string;
  price_per_person: string;
  seats_left: number;
}

export interface RescheduleResponse {
  booking_id: number;
  departure_id: number;
  total_price: string;
}

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  city: string;
}

export interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  created_at: string;
  bookings: number;
}
export interface MyBookingReviewRow extends MyBookingRow {
  reviewed: boolean;
}

export interface CreateReviewRequest {
  booking_id: number;
  rating: number;
  comment: string;
}

export interface PackageReviewRow {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: string;
}

export interface ReviewSummary {
  reviews: number;
  avg_rating: string | null;
  five: number;
  four: number;
  three: number;
  two: number;
  one: number;
}

export interface PackageReviews {
  summary: ReviewSummary;
  rows: PackageReviewRow[];
}

export interface FeaturedReview {
  id: number;
  rating: number;
  comment: string;
  reviewer: string;
  package_name: string;
}
export interface DashboardTotals {
  bookings: number;
  pending: number;
  revenue: string;
  collected: string;
  new_enquiries: number;
  customers: number;
}

export interface MonthRevenuePoint {
  label: string;
  revenue: string;
}

export interface CountPoint {
  label: string;
  bookings: number;
}

export interface RecentBookingRow {
  id: number;
  customer_name: string;
  package_name: string;
  status: BookingStatus;
  total_price: string;
  booked_at: string;
  amount_paid: string;
  balance_due: string;
}

export interface DashboardData {
  totals: DashboardTotals;
  monthly: MonthRevenuePoint[];
  destinations: CountPoint[];
  statuses: CountPoint[];
  recent: RecentBookingRow[];
}
export type CouponKind = "percent" | "fixed";

export interface CouponInput {
  code: string;
  description: string;
  kind: CouponKind;
  value: number;
  min_amount: number;
  max_uses: number | null;
  expires_on: string | null;
  show_on_site: boolean;
}

export interface CouponRow {
  id: number;
  code: string;
  description: string;
  kind: CouponKind;
  value: string;
  min_amount: string;
  max_uses: number | null;
  expires_on: string | null;
  active: boolean;
  show_on_site: boolean;
  created_at: string;
  uses: number;
}

export interface CouponCheck {
  price_before: string;
  coupon_id: number | null;
  discount: string;
  message: string;
  total_price: string;
}

export interface OfferRow {
  code: string;
  description: string;
  kind: CouponKind;
  value: string;
  min_amount: string;
  expires_on: string | null;
}

export interface CreateBookingCouponRequest extends CreateBookingRequest {
  coupon_code: string | null;
}
export interface PackageCardTyped extends PackageCardRow {
  trip_type: string;
}

export interface DestinationCard {
  id: number;
  city: string;
  country: string;
  region: string;
  packages: number;
  from_price: string | null;
}

export interface DestinationDetail {
  destination: Destination;
  packages: PackageCardTyped[];
}
export type VendorKind = "hotel" | "transport" | "guide";

export interface VendorInput {
  kind: VendorKind;
  name: string;
  city: string;
  phone: string;
  email: string;
  rate: number;
}

export interface VendorRow {
  id: number;
  kind: VendorKind;
  name: string;
  city: string;
  phone: string | null;
  email: string | null;
  rate: string;
  active: boolean;
  available: boolean | null;
  upcoming_blocks: number;
}

export interface VendorBlockInput {
  start_date: string;
  end_date: string;
  note: string;
}

export interface VendorBlockRow {
  id: number;
  vendor_id: number;
  start_date: string;
  end_date: string;
  note: string;
}

export interface AgentRow {
  id: number;
  name: string;
  email: string;
  manager_name: string | null;
  bookings: number;
}

export interface AgentInput {
  name: string;
  email: string;
  manager_id: number | null;
}