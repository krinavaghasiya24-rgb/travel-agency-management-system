import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, parseId, qint, qstr } from "./http";
import type { DepartureQuote } from "../../shared/types";

export const quoteRouter = Router();

// Public: the price for a departure and number of travellers, calculated by fn_booking_price
quoteRouter.get("/price", async (req, res) => {
  const departureId = parseId(qstr(req.query.departure_id));
  const travellers = qint(req.query.travellers, 1);
  if (departureId === null) {
    res.status(400).json({ error: "Invalid departure" });
    return;
  }
  if (travellers > 10) {
    res.status(400).json({ error: "You can book up to 10 travellers at a time" });
    return;
  }
  try {
    const result = await pool.query<DepartureQuote>(loadQuery("departure_quote"), [
      departureId,
      travellers,
    ]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Departure not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END