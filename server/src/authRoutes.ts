import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord } from "./http";
import { getUser, requireAuth, signToken } from "./auth";
import type { AuthResponse, AuthUser, MyBookingRow, Role } from "../../shared/types";

export const authRouter = Router();

interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  role: Role;
  name: string;
  customer_id: number | null;
  agent_id: number | null;
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

authRouter.post("/auth/signup", async (req, res) => {
  const body: Record<string, unknown> = isRecord(req.body) ? req.body : {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const phone = text(body.phone) === "" ? null : text(body.phone);
  const city = text(body.city) === "" ? null : text(body.city);

  if (name.length < 2) {
    res.status(400).json({ error: "Please enter your name" });
    return;
  }
  if (!email.includes("@")) {
    res.status(400).json({ error: "Please enter a valid email" });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }

  const client = await pool.connect();
  try {
    const existing = await client.query<UserRow>(loadQuery("user_by_email"), [email]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    await client.query("BEGIN");
    const created = await client.query<{ id: number }>(loadQuery("user_insert"), [
      email,
      hash,
      "customer",
    ]);
    const userId = created.rows[0].id;
    const customer = await client.query<{ id: number }>(loadQuery("customer_insert_for_user"), [
      name,
      email,
      phone,
      city,
      userId,
    ]);
    await client.query("COMMIT");

    const user: AuthUser = {
      id: userId,
      email,
      name,
      role: "customer",
      customer_id: customer.rows[0].id,
      agent_id: null,
    };
    const out: AuthResponse = { token: signToken(user), user };
    res.status(201).json(out);
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    fail(res, err);
  } finally {
    client.release();
  }
});

authRouter.post("/auth/login", async (req, res) => {
  const body: Record<string, unknown> = isRecord(req.body) ? req.body : {};
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (email === "" || password === "") {
    res.status(400).json({ error: "Enter your email and password" });
    return;
  }

  try {
    const found = await pool.query<UserRow>(loadQuery("user_by_email"), [email]);
    const row = found.rows[0];
    const matches = row ? await bcrypt.compare(password, row.password_hash) : false;
    if (!row || !matches) {
      res.status(401).json({ error: "Wrong email or password" });
      return;
    }
    const user: AuthUser = {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      customer_id: row.customer_id,
      agent_id: row.agent_id,
    };
    const out: AuthResponse = { token: signToken(user), user };
    res.json(out);
  } catch (err: unknown) {
    fail(res, err);
  }
});

authRouter.get("/auth/me", requireAuth, (_req, res) => {
  res.json(getUser(res));
});

authRouter.get("/my/bookings", requireAuth, async (_req, res) => {
  const user = getUser(res);
  if (!user || user.customer_id === null) {
    res.status(403).json({ error: "Only customers have a bookings page" });
    return;
  }
  try {
    const result = await pool.query<MyBookingRow>(loadQuery("my_bookings"), [user.customer_id]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END