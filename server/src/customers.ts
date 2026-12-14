import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId, pgCode, qint, qstr } from "./http";
import type { CustomerInput, CustomerRow, MyBookingRow, Paginated } from "../../shared/types";

export const customersRouter = Router();

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parseCustomer(raw: unknown): CustomerInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const name = text(raw.name, 100);
  const email = text(raw.email, 200).toLowerCase();
  if (name.length === 0 || name.length === 1) return "Please enter the customer's name";
  if (!email.includes("@")) return "Please enter a valid email";
  return { name, email, phone: text(raw.phone, 30), city: text(raw.city, 80) };
}

function orNull(v: string): string | null {
  return v === "" ? null : v;
}

function duplicate(err: unknown): boolean {
  return pgCode(err) === "23505";
}

customersRouter.get("/customers", async (req, res) => {
  const search = qstr(req.query.search);
  const page = qint(req.query.page, 1);
  const pageSize = Math.min(qint(req.query.page_size, 15), 100);
  try {
    const result = await pool.query<CustomerRow & { total_count: number }>(
      loadQuery("customers_list"),
      [search, pageSize, (page - 1) * pageSize],
    );
    const body: Paginated<CustomerRow> = {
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

customersRouter.get("/customers/:id/bookings", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid customer id" });
    return;
  }
  try {
    const result = await pool.query<MyBookingRow>(loadQuery("my_bookings"), [id]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

customersRouter.post("/customers", async (req, res) => {
  const parsed = parseCustomer(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("customer_insert"), [
      parsed.name,
      parsed.email,
      orNull(parsed.phone),
      orNull(parsed.city),
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    if (duplicate(err)) {
      res.status(409).json({ error: "A customer with this email already exists." });
      return;
    }
    fail(res, err);
  }
});

customersRouter.post("/customers/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const parsed = parseCustomer(req.body);
  if (id === null) {
    res.status(400).json({ error: "Invalid customer id" });
    return;
  }
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("customer_update"), [
      id,
      parsed.name,
      parsed.email,
      orNull(parsed.phone),
      orNull(parsed.city),
    ]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    if (duplicate(err)) {
      res.status(409).json({ error: "A customer with this email already exists." });
      return;
    }
    fail(res, err);
  }
});

customersRouter.post("/customers/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid customer id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("customer_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    if (pgCode(err) === "23503") {
      res.status(409).json({ error: "This customer has bookings, so they cannot be deleted." });
      return;
    }
    fail(res, err);
  }
});

// END