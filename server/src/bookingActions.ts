import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, parseId } from "./http";
import type { BookingStatusChange } from "../../shared/types";

export const bookingActionsRouter = Router();

interface BookingLock {
  status: string;
  departure_id: number;
  num_travellers: number;
}

bookingActionsRouter.post("/bookings/:id/cancel", async (req, res) => {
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

    // Lock the departure too, so seat counts stay correct during a simultaneous booking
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

bookingActionsRouter.post("/bookings/:id/confirm", async (req, res) => {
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

// END