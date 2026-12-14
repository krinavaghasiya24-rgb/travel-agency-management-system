# TravelEase: Travel Agency Management System

A full-stack travel agency system on **PostgreSQL**, with an **Express + TypeScript** API
(`pg` library, no ORM) and a **React + TypeScript** website. It has a public site for
customers and a staff panel for admin, manager and agent roles.

## Stack
- PostgreSQL 16 or newer, with hand-written SQL: every query is a `.sql` file in `db/queries`,
  and values are always passed as `$1, $2`, never joined into the SQL text
- Node.js 20 or newer, Express, TypeScript, `pg`, `jsonwebtoken`, `bcryptjs`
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

Open http://localhost:5173.

`npm run seed` can be run again at any time to reset the sample data. It clears customers,
agents, bookings, payments, reviews and enquiries. It does not clear user accounts or coupons,
so run `npm run create-staff` again afterwards to relink the agent login, and use a new email
if you sign up as a customer again.

## Development logins
| Role | Email | Password |
|---|---|---|
| Admin | admin@travel.test | Admin@12345 |
| Manager | manager@travel.test | Manager@12345 |
| Agent | agent@travel.test | Agent@12345 |

Customers sign up on the website. These passwords are for local development only.

## Folder structure
```
db/migrations/   numbered .sql files, applied in order by server/src/migrate.ts
db/queries/      one .sql file per query or report
db/seed.sql      generated sample data
server/src/      Express API
client/src/      React website (site/ = public pages, pages/ = staff panel)
shared/types.ts  row and API types used by both sides
docs/            ER diagram and EXPLAIN output
```

## ER diagram
![ER diagram](docs/er-diagram.png)

## Where each concept is demonstrated
| # | Concept | SQL file | Where to see it in the app |
|---|---|---|---|
| 1 | Schema design, normalisation (3NF) | `db/migrations/001` to `012` | ER diagram above. Travellers are a separate table because one booking has many travellers, each with their own name and age |
| 2 | Data types | `004`, `006`, `008` | NUMERIC(10,2) money, DATE departures, TIMESTAMPTZ booking time, JSONB itinerary |
| 3 | Constraints | `001`, `004`, `006`, `011`, `020` | Staff panel, Manage packages and Coupons forms show readable messages (`server/src/http.ts`) |
| 4 | One-to-many and many-to-many | `package_destinations_list.sql`, `package_upcoming_departures.sql` | Any package page: route in visit order, departures with seats left |
| 5 | Foreign key actions | `005`, `006`, `008`, `009` | Delete a package or customer that has bookings (blocked). See the SQL demos below |
| 6 | CRUD with parameterised queries | `package_insert.sql`, `customer_insert.sql`, `departure_update.sql` and others | Staff panel: Manage packages, Customers, Bookings, New booking |
| 7 | Filtering, sorting, search, pagination | `bookings_list.sql` | Staff panel, Bookings tab |
| 8 | INNER JOIN and LEFT JOIN | `bookings_list.sql`, `packages_without_departures.sql` | Bookings tab. Packages with no departures: bottom of Manage packages |
| 9 | Aggregates, GROUP BY, HAVING | `report_revenue_by_destination.sql`, `report_frequent_customers.sql` | Reports tab |
| 10 | CASE expressions | `package_upcoming_departures.sql` | Open / Almost full / Full badges on package pages |
| 11 | Subqueries and CTEs | `report_*.sql`, `coupon_check.sql` | Reports tab |
| 12 | Views | `016_create_views.sql` (`v_booking_summary`) | Dashboard, Recent bookings table |
| 13 | Transactions | `server/src/bookings.ts`, `bookingActions.ts`, `payments.ts`, `reschedule.ts` | Booking, cancelling, paying, rescheduling |
| 14 | Indexes and EXPLAIN | `015_create_indexes.sql` | See the EXPLAIN section below |
| 15 | CSV export | `server/src/reports.ts` | Reports tab, Download CSV |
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
Staff panel, Reports tab. Each report is its own file in `db/queries/`:
revenue by destination and month, month-over-month growth, agent leaderboard,
repeat customer rate, seat utilisation, and average rating per package.

## EXPLAIN before and after indexes
On 1,200 bookings. Full output: `docs/explain-before.txt` and `docs/explain-after.txt`.
```
EXPLAIN ANALYZE SELECT * FROM bookings WHERE departure_id = 5;
before: Seq Scan on bookings
after:  Bitmap Heap Scan using idx_bookings_departure_id
```
On a table this small the time saved is under a millisecond. The change in plan is the point.
PostgreSQL still scans the whole table for filters that match a large share of rows.

## Overbooking protection
A departure cannot be overbooked, even when two agents book the last seat at the same time.
1. `departures` has `CHECK (seats_booked >= 0 AND seats_booked <= capacity)`.
2. The booking transaction locks the departure row with `SELECT ... FOR UPDATE`, then checks seats left.

Run `npm run race` in `server` (with the API running). It creates a departure with one seat left
and sends two bookings together. Expected: one `HTTP 201`, one `HTTP 409`, then `PASS`.

## Foreign key action demos
Run these in pgAdmin's Query Tool, one at a time. `ROLLBACK` undoes them.
```sql
-- ON DELETE CASCADE: deleting a booking removes its travellers
BEGIN;
DELETE FROM bookings WHERE id = 1201;
SELECT count(*) FROM booking_travellers WHERE booking_id = 1201;   -- 0
ROLLBACK;

-- ON DELETE SET NULL: removing an agent clears the agent on their bookings
BEGIN;
DELETE FROM agents WHERE id = 5;
SELECT count(*) FROM bookings WHERE agent_id IS NULL;              -- larger than before
ROLLBACK;
```
`ON DELETE RESTRICT` is shown in the app: Manage packages, delete Goa Beach Escape, and it is refused.

## Read-only analyst role
```sql
SET ROLE analyst;
SELECT count(*) FROM v_booking_summary;                -- works
UPDATE bookings SET status = 'pending' WHERE id = 1;   -- permission denied
RESET ROLE;
```
Screenshot of the blocked UPDATE: `docs/analyst-blocked-update.png`.

## Known limitations
- Payment is a demo screen: no real money moves and no card details are stored.
- The staff panel can cancel bookings but has no screen to delete a booking or an agent.
  Those foreign key actions are shown with SQL above.
- Hotel, transport and guide vendors, Excel and PDF export, and destination pages are not built yet.