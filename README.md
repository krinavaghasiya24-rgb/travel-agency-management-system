# TravelEase: Travel Agency Management System

A full-stack travel agency system on **PostgreSQL**, with an **Express + TypeScript** API
(`pg` library, no ORM) and a **React + TypeScript** website. It has a public site for
customers and a staff panel for admin, manager and agent roles.

## Features
**Customer website:** home page with search, packages with filters and trip types, destination
pages, package pages with itinerary, departures and reviews, signup and login, booking with
group discounts and coupon codes, demo payment with a printable receipt, My bookings with
cancel and review, enquiry forms (package, flight, hotel, cab, visa), About, Contact, FAQ,
and a WhatsApp button.

**Staff panel:** dashboard with charts, bookings (filter, confirm, complete, reschedule, cancel,
cash payment), customers with booking history, package and departure management, coupons and
offers, hotel, transport and guide vendors with availability, enquiries inbox, six reports with
CSV, Excel and PDF export, audit log, agents and cleanup. Admin, manager and agent roles see
different tabs and the API enforces the same rules.

## Stack
- PostgreSQL 16 or newer, with hand-written SQL: every query is a `.sql` file in `db/queries`,
  and values are always passed as `$1, $2`, never joined into the SQL text
- Node.js 20 or newer, Express, TypeScript, `pg`, `jsonwebtoken`, `bcryptjs`, `exceljs`, `pdfkit`
- React, Vite, React Router, Recharts
- Row and API types shared by both sides in `shared/types.ts`, with no `any`

## Setup on a fresh machine
1. Install **Node.js 20 or newer** and **PostgreSQL 16 or newer** (with pgAdmin).
2. Create an empty database named `travel_agency` (pgAdmin: right-click Databases, Create, Database).
3. In the `server` folder, copy `.env.example` to `.env` and fill in your values:
   ```
   PORT=4000
   DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/travel_agency
   JWT_SECRET=a_long_random_value
   ```
4. Build the database and the sample data:
   ```powershell
   cd server
   npm install
   npm run migrate        # applies db/migrations/*.sql in order
   npm run seed           # 1,200 bookings over 12 months, built with generate_series
   npm run create-staff   # creates the three staff logins below
   ```
5. Install the website:
   ```powershell
   cd ..\client
   npm install
   ```
6. Start both programs in two terminals:
   ```powershell
   cd server
   npm run dev            # API on http://localhost:4000
   ```
   ```powershell
   cd client
   npm run dev            # website on http://localhost:5173
   ```

Open http://localhost:5173. Photos go in `client/public/images/` (`hero.jpg`) and
`client/public/images/packages/` (for example `goa.jpg`). A package without a photo shows a
coloured card with an icon instead.

`npm run seed` can be run again at any time to reset the sample data. It clears customers,
agents, bookings, payments, reviews and enquiries. It does not clear user accounts, coupons or
vendors, so run `npm run create-staff` again afterwards to relink the agent login.

## Development logins
| Role | Email |
|---|---|
| Admin | admin@travel.test |
| Manager | manager@travel.test |
| Agent | agent@travel.test |

Login credentials should be configured securely in the local environment.
Customers can sign up on the website.
Customers sign up on the website. These passwords are for local development only.

## Folder structure
```
db/migrations/   numbered .sql files, applied in order by server/src/migrate.ts
db/queries/      one .sql file per query or report
db/seed.sql      generated sample data
server/src/      Express API
client/src/      React website (site/ = public pages, pages/ = staff panel)
shared/types.ts  row and API types used by both sides
docs/            EXPLAIN output before and after the indexes
```

## Where each concept is demonstrated
| # | Concept | SQL file | Where to see it in the app |
|---|---|---|---|
| 1 | Schema design, normalisation (3NF) | `db/migrations/001` to `012` | Each fact is stored once. Travellers are a separate table because one booking has many travellers, each with their own name and age |
| 2 | Data types | `004`, `006`, `008` | NUMERIC(10,2) money, DATE departures, TIMESTAMPTZ booking time, JSONB itinerary |
| 3 | Constraints | `001`, `004`, `006`, `011`, `020`, `023` | Staff forms show readable messages (`server/src/http.ts`) |
| 4 | One-to-many and many-to-many | `package_destinations_list.sql`, `package_upcoming_departures.sql` | Any package page: route in visit order, departures with seats left |
| 5 | Foreign key actions | `005`, `006`, `008`, `009` | Staff panel: delete a package with departures (blocked), delete a booking (travellers removed), delete an agent (their bookings keep no agent) |
| 6 | CRUD with parameterised queries | `package_insert.sql`, `customer_insert.sql`, `departure_update.sql`, `vendor_insert.sql` and others | Manage packages, Customers, Vendors, Agents and cleanup |
| 7 | Filtering, sorting, search, pagination | `bookings_list.sql` | Staff panel, Bookings tab |
| 8 | INNER JOIN and LEFT JOIN | `bookings_list.sql`, `packages_without_departures.sql` | Bookings tab. Packages with no departures: bottom of Manage packages |
| 9 | Aggregates, GROUP BY, HAVING | `report_revenue_by_destination.sql`, `report_frequent_customers.sql` | Reports tab |
| 10 | CASE expressions | `package_upcoming_departures.sql`, `022_create_v_package_cards.sql` | Open / Almost full / Full badges, and the trip type filter |
| 11 | Subqueries and CTEs | `report_*.sql`, `coupon_check.sql` | Reports tab |
| 12 | Views | `016_create_views.sql`, `022_create_v_package_cards.sql` | Dashboard recent bookings, package cards |
| 13 | Transactions | `server/src/bookings.ts`, `bookingActions.ts`, `payments.ts`, `reschedule.ts`, `adminTools.ts` | Booking, cancelling, paying, rescheduling, deleting |
| 14 | Indexes and EXPLAIN | `015_create_indexes.sql` | See the EXPLAIN section below |
| 15 | CSV export | `server/src/reports.ts` | Reports tab, CSV button (Excel and PDF in `exportFiles.ts`) |
| 16 | Window functions | `report_monthly_growth.sql`, `report_agent_leaderboard.sql` | Reports tab: RANK, LAG, running total |
| 17 | Row locking (FOR UPDATE) | `departure_lock.sql`, `server/src/race-test.ts` | `npm run race`, two bookings for the last seat |
| 18 | Triggers | `014_create_booking_status_trigger.sql`, `019_review_rules.sql` | Staff panel, Audit log tab |
| 19 | Stored function (PL/pgSQL) | `013_create_fn_booking_price.sql`, `021_create_fn_check_coupon.sql` | Price and group discount in the booking box, coupons |
| 20 | Recursive CTE and self-join | `agent_hierarchy.sql` | Staff panel, Explore tab |
| 21 | Materialized view | `016_create_views.sql` (`mv_monthly_sales`) | Reports tab, Refresh button |
| 22 | JSONB queries with a GIN index | `package_search_activity.sql`, `017_jsonb_index_and_analyst_role.sql` | Staff panel, Explore tab, search by activity |
| 23 | Roles and permissions | `017_jsonb_index_and_analyst_role.sql` | See the analyst role section below |
| 24 | Migrations | `db/migrations/`, `server/src/migrate.ts` | `npm run migrate` |
| 25 | Typed database rows | `shared/types.ts` | Every query result and API response is typed, with no `any` |

## Reports page
Staff panel, Reports tab. Each report is its own file in `db/queries/` and can be downloaded as
CSV, Excel or PDF: revenue by destination and month, month-over-month growth, agent leaderboard,
repeat customer rate, seat utilisation, and average rating per package.


## EXPLAIN before and after indexes

On approximately 1,200 bookings, the same query was tested before and after using the `idx_bookings_status` index.

Full output:
- `docs/explain-before.txt`
- `docs/explain-after.txt`

Query used in both tests:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM bookings
WHERE status = 'cancelled'
  AND booked_at >= NOW() - INTERVAL '60 days';
```

**Before (sequential scan):**
- PostgreSQL scanned the bookings table.
- Execution time: 1.205 ms.

**After (index-assisted scan):**
- PostgreSQL used `idx_bookings_status` with a Bitmap Heap Scan.
- Execution time: 7.143 ms.

The indexed query was slower in this particular test because the table is small and the index scan involved additional disk reads. An index does not always improve execution time. PostgreSQL chooses a query plan based on its cost estimates and available data.

The important point is that both tests used the same query, making the execution plans comparable.

## Overbooking protection
A departure cannot be overbooked, even when two agents book the last seat at the same time.
1. `departures` has `CHECK (seats_booked >= 0 AND seats_booked <= capacity)`.
2. The booking transaction locks the departure row with `SELECT ... FOR UPDATE`, then checks seats left.

Run `npm run race` in `server` (with the API running). It creates a departure with one seat left
and sends two bookings together. Expected: one `HTTP 201`, one `HTTP 409`, then `PASS`.

## Foreign key actions
All three are shown in the staff panel:
- `ON DELETE RESTRICT`: Manage packages, delete a package that has departures. It is refused.
- `ON DELETE CASCADE`: Agents and cleanup, delete a booking that has no payments. Its travellers are removed too.
- `ON DELETE SET NULL`: Agents and cleanup, delete an agent. Their bookings stay, with no agent.

## Read-only analyst role
The `analyst` database role can read the booking summary view and the monthly sales view, but it
cannot read or change the underlying tables. Created in `017_jsonb_index_and_analyst_role.sql`.
```sql
BEGIN;
SET LOCAL ROLE analyst;
SELECT count(*) FROM v_booking_summary;                -- works
UPDATE bookings SET status = 'pending' WHERE id = 1;   -- ERROR: permission denied for table bookings
ROLLBACK;
```

## Known limitations
- Payment is a demo screen: no real money moves and no card details are stored. A gateway such
  as Razorpay would replace `server/src/payments.ts` and the Pay button.
- Vendors and their blocked dates are managed by staff, but they are not yet linked to individual
  bookings.

## SQL Analytics

### 1. Monthly Booking Trends
Uses `mv_monthly_sales` to analyse monthly bookings, travellers and revenue.

### 2. Destination Revenue
Uses `v_destination_revenue` to identify destinations with the highest revenue.

### 3. Agent Performance
Analyses agent-wise bookings, revenue and payment collections.

### 4. Booking Cancellation Analysis
Calculates booking counts and percentages by booking status.

### 5. Customer Spending
Identifies the top customers by confirmed and completed booking spending.

### 6. Outstanding Payments
Identifies bookings with unpaid balances using `v_booking_summary`.

### 7. Monthly Destination Revenue
Uses `v_destination_monthly_revenue` to analyse revenue for each destination month by month.
