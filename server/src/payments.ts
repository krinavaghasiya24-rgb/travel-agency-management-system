import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId } from "./http";
import { getUser, requireAuth } from "./auth";
import type { PayResponse, PaymentMethod } from "../../shared/types";

export const paymentsRouter = Router();

const METHODS: PaymentMethod[] = ["card", "upi", "netbanking", "cash"];

function isMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && METHODS.some((m) => m === v);
}

interface PayLock {
  customer_id: number;
  status: string;
  balance: string;
}

// Demo payment: records the full remaining balance and confirms a pending booking.
// A real gateway such as Razorpay would replace this with order creation + signature check.
paymentsRouter.post("/bookings/:id/pay", requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  const user = getUser(res);
  const body: unknown = req.body;
  const method = isRecord(body) ? body.method : undefined;
  if (id === null || !user || !isMethod(method)) {
    res.status(400).json({ error: "Choose a payment method" });
    return;
  }

  const isCustomer = user.role === "customer";
  if (isCustomer && method === "cash") {
    res.status(403).json({ error: "Cash payments are recorded by our staff" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the booking row so two payments at the same moment cannot both go through
    const found = await client.query<PayLock>(loadQuery("booking_payment_lock"), [id]);
    if (found.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    const booking = found.rows[0];
    if (isCustomer && booking.customer_id !== user.customer_id) {
      await client.query("ROLLBACK");
      res.status(403).json({ error: "That is not your booking" });
      return;
    }
    if (booking.status !== "pending" && booking.status !== "confirmed") {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "This booking cannot be paid" });
      return;
    }
    if (Number(booking.balance) <= 0) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "This booking is already paid in full" });
      return;
    }

    const reference = `DEMO-${String(id).padStart(6, "0")}-${Date.now()}`;
    const paid = await client.query<{ id: number; paid_at: string }>(loadQuery("payment_insert"), [
      id,
      booking.balance,
      method,
      reference,
    ]);

    if (booking.status === "pending") {
      await client.query(loadQuery("booking_set_status"), [id, "confirmed"]);
    }
    await client.query("COMMIT");

    const out: PayResponse = {
      booking_id: id,
      payment_id: paid.rows[0].id,
      amount: booking.balance,
      status: "confirmed",
      paid_at: paid.rows[0].paid_at,
    };
    res.status(201).json(out);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

// END