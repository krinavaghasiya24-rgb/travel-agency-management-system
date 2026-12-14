import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, parseId } from "./http";
import { getUser, requireAuth } from "./auth";
import type {
  BookingDetailRow,
  BookingReceipt,
  BookingTraveller,
  Payment,
} from "../../shared/types";

export const myBookingsRouter = Router();

interface PaidSummary {
  amount_paid: string;
  balance_due: string;
}

// One booking with travellers and payments. Customers can only open their own; staff can open any.
myBookingsRouter.get("/my/bookings/:id", requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  const user = getUser(res);
  if (id === null || !user) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }
  try {
    const found = await pool.query<BookingDetailRow>(loadQuery("booking_detail"), [id]);
    if (found.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    const row = found.rows[0];
    if (user.role === "customer" && row.customer_id !== user.customer_id) {
      res.status(403).json({ error: "That is not your booking" });
      return;
    }

    const [people, pays, summary] = await Promise.all([
      pool.query<BookingTraveller>(loadQuery("booking_travellers_list"), [id]),
      pool.query<Payment>(loadQuery("booking_payments_list"), [id]),
      pool.query<PaidSummary>(loadQuery("booking_paid_summary"), [id]),
    ]);

    const body: BookingReceipt = {
      ...row,
      travellers: people.rows,
      payments: pays.rows,
      amount_paid: summary.rows[0].amount_paid,
      balance_due: summary.rows[0].balance_due,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END