import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, posInt, qint, qstr } from "./http";
import type {
  BookingListRow,
  Paginated,
  TravellerInput,
  CreateBookingCouponRequest,
  CreateBookingResponse,
} from "../../shared/types";

export const bookingsRouter = Router();

const STATUSES = ["pending", "confirmed", "cancelled", "completed"];
const SORTS = ["booked_at", "total_price", "customer_name"];
const DIRS = ["asc", "desc"];

function isValidAge(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && Math.min(Math.max(v, 0), 120) === v;
}

function parseCreateBooking(raw: unknown): CreateBookingCouponRequest | null {
  if (!isRecord(raw)) return null;

  const customerId = posInt(raw.customer_id);
  const departureId = posInt(raw.departure_id);
  if (customerId === null || departureId === null) return null;

  const hasAgent = raw.agent_id !== undefined && raw.agent_id !== null;
  const agentId = hasAgent ? posInt(raw.agent_id) : null;
  if (hasAgent && agentId === null) return null;

  if (!Array.isArray(raw.travellers)) return null;
  const list: unknown[] = raw.travellers;
  if (list.length === 0 || list.length > 10) return null;

  const travellers: TravellerInput[] = [];
  for (const t of list) {
    if (!isRecord(t)) return null;
    const name = typeof t.traveller_name === "string" ? t.traveller_name.trim() : "";
    const age = t.age;
    if (name === "") return null;
    if (!isValidAge(age)) return null;
    travellers.push({ traveller_name: name, age });
  }

  const rawCoupon = raw.coupon_code;
  let couponCode: string | null = null;
  if (typeof rawCoupon === "string" && rawCoupon.trim() !== "") {
    couponCode = rawCoupon.trim().toUpperCase().slice(0, 20);
  }

  return {
    customer_id: customerId,
    departure_id: departureId,
    agent_id: agentId,
    travellers,
    coupon_code: couponCode,
  };
}

bookingsRouter.get("/bookings", async (req, res) => {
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

interface CouponResult {
  coupon_id: number | null;
  discount: string;
  message: string;
}

bookingsRouter.post("/bookings", async (req, res) => {
  const input = parseCreateBooking(req.body);
  if (!input) {
    res.status(400).json({
      error: "Send customer_id, departure_id and 1 to 10 travellers with name and age.",
    });
    return;
  }

  const count = input.travellers.length;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the departure row: a second request for it waits here until this one finishes.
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
      const text = seatsLeft === 0 ? "This departure is full" : `Only ${seatsLeft} seat(s) left`;
      res.status(409).json({ error: text });
      return;
    }

    const price = await client.query<{ total: string }>(loadQuery("booking_price"), [
      input.departure_id,
      count,
    ]);

    // The coupon row is locked too, so a limited coupon cannot be used twice at once
    let couponId: number | null = null;
    let discount = "0";
    if (input.coupon_code !== null) {
      const check = await client.query<CouponResult>(loadQuery("booking_coupon"), [
        input.coupon_code,
        price.rows[0].total,
      ]);
      const verdict = check.rows[0];
      if (verdict.coupon_id === null) {
        await client.query("ROLLBACK");
        res.status(409).json({ error: verdict.message });
        return;
      }
      couponId = verdict.coupon_id;
      discount = verdict.discount;
    }

    const booking = await client.query<{ id: number; total_price: string }>(
      loadQuery("booking_insert"),
      [
        input.customer_id,
        input.departure_id,
        input.agent_id,
        count,
        price.rows[0].total,
        couponId,
        discount,
      ],
    );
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
      total_price: booking.rows[0].total_price,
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

// END