import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId, pgCode, posInt } from "./http";
import type { AgentInput, AgentRow } from "../../shared/types";

export const adminToolsRouter = Router();

interface BookingState {
  status: string;
  departure_id: number;
  num_travellers: number;
}

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parseAgent(raw: unknown): AgentInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const name = text(raw.name, 100);
  const email = text(raw.email, 200).toLowerCase();
  if (name.length === 0 || name.length === 1) return "Please enter the agent's name";
  if (!email.includes("@")) return "Please enter a valid email";
  const hasManager = raw.manager_id !== null && raw.manager_id !== undefined;
  const managerId = hasManager ? posInt(raw.manager_id) : null;
  if (hasManager && managerId === null) return "Choose a valid manager";
  return { name, email, manager_id: managerId };
}

adminToolsRouter.get("/admin/agents", async (_req, res) => {
  try {
    const result = await pool.query<AgentRow>(loadQuery("agents_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

adminToolsRouter.post("/admin/agents", async (req, res) => {
  const parsed = parseAgent(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("agent_insert"), [
      parsed.name,
      parsed.email,
      parsed.manager_id,
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    if (pgCode(err) === "23505") {
      res.status(409).json({ error: "An agent with this email already exists." });
      return;
    }
    fail(res, err);
  }
});

// ON DELETE SET NULL: the agent's bookings and team members keep existing, with no agent or manager
adminToolsRouter.post("/admin/agents/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid agent id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("agent_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Agent not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

// ON DELETE CASCADE: deleting a booking also removes its travellers (and its review)
adminToolsRouter.post("/admin/bookings/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query<BookingState>(loadQuery("booking_lock"), [id]);
    if (found.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    const booking = found.rows[0];

    // A booking that still holds seats gives them back before it disappears
    if (booking.status === "pending" || booking.status === "confirmed") {
      await client.query(loadQuery("departure_lock"), [booking.departure_id]);
      await client.query(loadQuery("departure_release_seats"), [
        booking.departure_id,
        booking.num_travellers,
      ]);
    }
    await client.query(loadQuery("booking_delete"), [id]);
    await client.query("COMMIT");
    res.json({ id });
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    if (pgCode(err) === "23503") {
      res.status(409).json({
        error: "This booking has payments, so it cannot be deleted. Cancel it instead.",
      });
      return;
    }
    fail(res, err);
  } finally {
    client.release();
  }
});

// END