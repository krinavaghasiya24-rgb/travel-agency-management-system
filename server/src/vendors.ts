import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { between, fail, isRecord, parseId, pgCode, qstr } from "./http";
import type {
  VendorBlockInput,
  VendorBlockRow,
  VendorInput,
  VendorKind,
  VendorRow,
} from "../../shared/types";

export const vendorsRouter = Router();

const KINDS: VendorKind[] = ["hotel", "transport", "guide"];

function isKind(v: unknown): v is VendorKind {
  return typeof v === "string" && KINDS.some((k) => k === v);
}

function isDate(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
}

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parseVendor(raw: unknown): VendorInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const kind = raw.kind;
  const name = text(raw.name, 100);
  const city = text(raw.city, 80);
  const rate = raw.rate;
  if (!isKind(kind)) return "Choose hotel, transport or guide";
  if (name.length === 0 || name.length === 1) return "Please enter a name";
  if (city === "") return "Please enter a city";
  if (typeof rate !== "number" || !Number.isFinite(rate) || !between(rate, 0, 10000000)) {
    return "Enter a rate between 0 and 1,00,00,000";
  }
  return { kind, name, city, phone: text(raw.phone, 30), email: text(raw.email, 120), rate };
}

function parseBlock(raw: unknown): VendorBlockInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const start = raw.start_date;
  const end = raw.end_date;
  if (!isDate(start) || !isDate(end)) return "Choose a start date and an end date";
  if (!(Date.parse(end) >= Date.parse(start))) return "The end date cannot be before the start date";
  return { start_date: start, end_date: end, note: text(raw.note, 200) };
}

// Staff: list vendors, optionally checking who is free between two dates
vendorsRouter.get("/vendors", async (req, res) => {
  const kind = qstr(req.query.kind);
  const city = qstr(req.query.city);
  const from = qstr(req.query.from);
  const to = qstr(req.query.to);
  if (kind !== null && !isKind(kind)) {
    res.status(400).json({ error: "Invalid type" });
    return;
  }
  if ((from === null) !== (to === null) || (from !== null && (!isDate(from) || !isDate(to)))) {
    res.status(400).json({ error: "Choose both a start and an end date to check availability" });
    return;
  }
  try {
    const result = await pool.query<VendorRow>(loadQuery("vendors_list"), [kind, city, from, to]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

vendorsRouter.post("/vendors", async (req, res) => {
  const parsed = parseVendor(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("vendor_insert"), [
      parsed.kind,
      parsed.name,
      parsed.city,
      parsed.phone === "" ? null : parsed.phone,
      parsed.email === "" ? null : parsed.email,
      parsed.rate.toFixed(2),
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    if (pgCode(err) === "23505") {
      res.status(409).json({ error: "This vendor already exists in that city." });
      return;
    }
    fail(res, err);
  }
});

vendorsRouter.post("/vendors/:id/active", async (req, res) => {
  const id = parseId(req.params.id);
  const body: unknown = req.body;
  const active = isRecord(body) ? body.active : undefined;
  if (id === null || typeof active !== "boolean") {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("vendor_set_active"), [id, active]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }
    res.json({ id, active });
  } catch (err: unknown) {
    fail(res, err);
  }
});

vendorsRouter.post("/vendors/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid vendor id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("vendor_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Vendor not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

vendorsRouter.get("/vendors/:id/blocks", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid vendor id" });
    return;
  }
  try {
    const result = await pool.query<VendorBlockRow>(loadQuery("vendor_blocks_list"), [id]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

vendorsRouter.post("/vendors/:id/blocks", async (req, res) => {
  const id = parseId(req.params.id);
  const parsed = parseBlock(req.body);
  if (id === null) {
    res.status(400).json({ error: "Invalid vendor id" });
    return;
  }
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("vendor_block_insert"), [
      id,
      parsed.start_date,
      parsed.end_date,
      parsed.note,
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

vendorsRouter.post("/vendor-blocks/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("vendor_block_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END