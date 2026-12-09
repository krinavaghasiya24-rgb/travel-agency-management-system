import { Router } from "express";
import type { Response } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import type {
  BookingListRow,
  Paginated,
  PackageSummary,
  PackageDestinationRow,
  DepartureRow,
  PackageDetail,
  TravelPackage,
  TravellerInput,
  CreateBookingRequest,
  CreateBookingResponse,
  BookingStatusChange,
  AuditLogEntry,
} from "../../shared/types";

export const router = Router();

const STATUSES = ["pending", "confirmed", "cancelled", "completed"];
const SORTS = ["booked_at", "total_price", "customer_name"];
const DIRS = ["asc", "desc"];

function qstr(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function qint(v: unknown, fallback: number): number {
  const n = typeof v === "string" ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function pgCode(err: unknown): string | null {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}

function friendlyError(err: unknown): { status: number; message: string } {
  switch (pgCode(err)) {
    case "23505":
      return { status: 409, message: "That value already exists (it must be unique)." };
    case "23503":
      return {
        status: 409,
        message: "This refers to a record that does not exist, or is still in use by other records.",
      };
    case "23514":
      return { status: 400, message: "A value is not allowed (a check rule failed)." };
    case "23502":
      return { status: 400, message: "A required value is missing." };
    default:
      return { status: 500, message: err instanceof Error ? err.message : "Unknown error" };
  }
}

function fail(res: Response, err: unknown): void {
  const { status, message } = friendlyError(err);
  res.status(status).json({ error: message });
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function posInt(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

function parseCreateBooking(raw: unknown): CreateBookingRequest | null {
  if (!isRecord(raw)) return null;

  const customerId = posInt(raw.customer_id);
  const departureId = posInt(raw.departure_id);
  if (customerId === null || departureId === null) return null;

  const hasAgent = raw.agent_id !== undefined && raw.agent_id !== null;
  const agentId = hasAgent ? posInt(raw.agent_id) : null;
  if (hasAgent && agentId === null) return null;

  if (!Array.isArray(raw.travellers)) return null;
  const list: unknown[] = raw.travellers;
  if (list.length < 1 || list.length > 10) return null;

  const travellers: TravellerInput[] = [];
  for (const t of list) {
    if (!isRecord(t)) return null;
    const name = typeof t.traveller_name === "string" ? t.traveller_name.trim() : "";
    const age = t.age;
    if (name === "" || typeof age !== "number" || !Number.isInteger(age) || age < 0 || age > 120) {
      return null;
    }
    travellers.push({ traveller_name: name, age });
  }

  return { customer_id: customerId, departure_id: departureId, agent_id: agentId, travellers };
}

router.get("/bookings", async (req, res) => {
  const status = qstr(req.query.status);
  const destination = qstr(req.query.destination);
  const from = qstr(req.query.from);
  const to = qstr(req.query.to);
  const search = qstr(req.query.search);
  const sort = qstr(req.query.sort) ?? "booked_at";
  const dir = qstr(req.query.dir) ?? "desc";
  const page = qint(req.query.page, 1);
  const pageSize = Math.min(qint(req.query.page_size, 20), 100);

  if (status && !STATUSES.includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  if (!SORTS.includes(sort) || !DIRS.includes(dir)) {
    res.status(400).json({ error: "Invalid sort" });
    return;
  }

  try {
    const result = await pool.query<BookingListRow & { total_count: number }>(
      loadQuery("bookings_list"),
      [status, destination, from, to, search, sort, dir, pageSize, (page - 1) * pageSize],
    );
    const body: Paginated<BookingListRow> = {
      rows: result.rows.map(({ total_count, ...row }) => row),
      total: result.rows[0]?.total_count ?? 0,
      page,
      page_size: pageSize,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

interface DepartureLock {
  capacity: number;
  seats_booked: number;
  bookable: boolean;
}

router.post("/bookings", async (req, res) => {
  const input = parseCreateBooking(req.body);
  if (!input) {
    res.status(400).json({
      error:
        "Send customer_id, departure_id and 1 to 10 travellers, each with traveller_name and age (0-120).",
    });
    return;
  }

  const count = input.travellers.length;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock this departure's row. A second request for the same departure waits here
    // until this transaction commits or rolls back, then sees the updated seats.
    const lock = await client.query<DepartureLock>(loadQuery("departure_lock"), [
      input.departure_id,
    ]);
    if (lock.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Departure not found" });
      return;
    }

    const departure = lock.rows[0];
    if (!departure.bookable) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "This departure has already left" });
      return;
    }

    const seatsLeft = departure.capacity - departure.seats_booked;
    if (count > seatsLeft) {
      await client.query("ROLLBACK");
      res.status(409).json({
        error:
          seatsLeft === 0
            ? "This departure is full"
            : `Only ${seatsLeft} seat(s) left on this departure`,
      });
      return;
    }

    const price = await client.query<{ total: string }>(loadQuery("booking_price"), [
      input.departure_id,
      count,
    ]);

    const booking = await client.query<{ id: number }>(loadQuery("booking_insert"), [
      input.customer_id,
      input.departure_id,
      input.agent_id,
      count,
      price.rows[0].total,
    ]);
    const bookingId = booking.rows[0].id;

    for (const t of input.travellers) {
      await client.query(loadQuery("booking_traveller_insert"), [
        bookingId,
        t.traveller_name,
        t.age,
      ]);
    }

    await client.query(loadQuery("departure_add_seats"), [input.departure_id, count]);

    await client.query("COMMIT");

    const body: CreateBookingResponse = {
      booking_id: bookingId,
      total_price: price.rows[0].total,
      seats_left: seatsLeft - count,
    };
    res.status(201).json(body);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

router.get("/packages", async (_req, res) => {
  try {
    const result = await pool.query<PackageSummary>(loadQuery("packages_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Must come before /packages/:id
router.get("/packages/without-departures", async (_req, res) => {
  try {
    const result = await pool.query<PackageSummary>(loadQuery("packages_without_departures"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

router.get("/packages/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  try {
    const pkg = await pool.query<TravelPackage>(loadQuery("package_by_id"), [id]);
    if (pkg.rows.length === 0) {
      res.status(404).json({ error: "Package not found" });
      return;
    }
    const [dest, deps] = await Promise.all([
      pool.query<PackageDestinationRow>(loadQuery("package_destinations_list"), [id]),
      pool.query<DepartureRow>(loadQuery("package_upcoming_departures"), [id]),
    ]);
    const body: PackageDetail = {
      package: pkg.rows[0],
      destinations: dest.rows,
      departures: deps.rows,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});
interface BookingLock {
  status: string;
  departure_id: number;
  num_travellers: number;
}

function parseId(v: string): number | null {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

router.post("/bookings/:id/cancel", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<BookingLock>(loadQuery("booking_lock"), [id]);
    if (found.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    const booking = found.rows[0];
    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "This booking is already cancelled" });
      return;
    }
    if (booking.status === "completed") {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "A completed booking cannot be cancelled" });
      return;
    }

    // Lock the departure too, so seat counts stay correct if a booking happens at the same time
    await client.query(loadQuery("departure_lock"), [booking.departure_id]);
    await client.query(loadQuery("booking_set_status"), [id, "cancelled"]);
    await client.query(loadQuery("departure_release_seats"), [
      booking.departure_id,
      booking.num_travellers,
    ]);

    await client.query("COMMIT");
    const body: BookingStatusChange = { booking_id: id, status: "cancelled" };
    res.json(body);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

router.post("/bookings/:id/confirm", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<BookingLock>(loadQuery("booking_lock"), [id]);
    if (found.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    if (found.rows[0].status !== "pending") {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "Only a pending booking can be confirmed" });
      return;
    }

    await client.query(loadQuery("booking_set_status"), [id, "confirmed"]);
    await client.query("COMMIT");
    const body: BookingStatusChange = { booking_id: id, status: "confirmed" };
    res.json(body);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

router.get("/audit", async (req, res) => {
  const page = qint(req.query.page, 1);
  const pageSize = Math.min(qint(req.query.page_size, 20), 100);
  try {
    const result = await pool.query<AuditLogEntry & { total_count: number }>(
      loadQuery("audit_list"),
      [pageSize, (page - 1) * pageSize],
    );
    const body: Paginated<AuditLogEntry> = {
      rows: result.rows.map(({ total_count, ...row }) => row),
      total: result.rows[0]?.total_count ?? 0,
      page,
      page_size: pageSize,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});