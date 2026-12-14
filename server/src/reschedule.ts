import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId, posInt } from "./http";
import type { RescheduleOption, RescheduleResponse } from "../../shared/types";

export const rescheduleRouter = Router();

interface BookingState {
  status: string;
  departure_id: number;
  num_travellers: number;
  package_id: number;
}

interface DepartureState {
  capacity: number;
  seats_booked: number;
  bookable: boolean;
}

rescheduleRouter.get("/bookings/:id/reschedule-options", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }
  try {
    const result = await pool.query<RescheduleOption>(loadQuery("reschedule_options"), [id]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

rescheduleRouter.post("/bookings/:id/reschedule", async (req, res) => {
  const id = parseId(req.params.id);
  const body: unknown = req.body;
  const target = isRecord(body) ? posInt(body.departure_id) : null;
  if (id === null || target === null) {
    res.status(400).json({ error: "Choose a departure to move the booking to" });
    return;
  }

  const client = await pool.connect();

  async function reject(status: number, message: string): Promise<void> {
    await client.query("ROLLBACK");
    res.status(status).json({ error: message });
  }

  try {
    await client.query("BEGIN");

    const found = await client.query<BookingState>(loadQuery("booking_for_reschedule"), [id]);
    if (found.rows.length === 0) {
      await reject(404, "Booking not found");
      return;
    }
    const booking = found.rows[0];
    if (booking.status !== "pending" && booking.status !== "confirmed") {
      await reject(409, "Only pending or confirmed bookings can be rescheduled");
      return;
    }
    if (target === booking.departure_id) {
      await reject(409, "Choose a different departure");
      return;
    }

    const targetInfo = await client.query<{ package_id: number }>(loadQuery("departure_package"), [target]);
    if (targetInfo.rows.length === 0) {
      await reject(404, "Departure not found");
      return;
    }
    if (targetInfo.rows[0].package_id !== booking.package_id) {
      await reject(409, "Choose a departure of the same package");
      return;
    }

    // Lock both departures in id order, so two reschedules at once cannot deadlock
    const order = [booking.departure_id, target].sort((a, b) => a - b);
    const locked = new Map<number, DepartureState>();
    for (const departureId of order) {
      const row = await client.query<DepartureState>(loadQuery("departure_lock"), [departureId]);
      if (row.rows.length === 1) locked.set(departureId, row.rows[0]);
    }

    const next = locked.get(target);
    if (!next || !next.bookable) {
      await reject(409, "That departure has already left");
      return;
    }
    const seatsLeft = next.capacity - next.seats_booked;
    if (booking.num_travellers > seatsLeft) {
      await reject(409, `Only ${seatsLeft} seat(s) left on that departure`);
      return;
    }

    const price = await client.query<{ total: string }>(loadQuery("booking_price"), [
      target,
      booking.num_travellers,
    ]);
    const paid = await client.query<{ amount_paid: string }>(loadQuery("booking_paid_summary"), [id]);
    if (Number(paid.rows[0].amount_paid) > Number(price.rows[0].total)) {
      await reject(409, "The new price is lower than the amount already paid. Refund first.");
      return;
    }

    await client.query(loadQuery("booking_update_departure"), [id, target, price.rows[0].total]);
    await client.query(loadQuery("departure_release_seats"), [
      booking.departure_id,
      booking.num_travellers,
    ]);
    await client.query(loadQuery("departure_add_seats"), [target, booking.num_travellers]);
    await client.query("COMMIT");

    const out: RescheduleResponse = {
      booking_id: id,
      departure_id: target,
      total_price: price.rows[0].total,
    };
    res.json(out);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

// END