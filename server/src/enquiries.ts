import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId, qstr } from "./http";
import type {
  CreateEnquiryRequest,
  EnquiryKind,
  EnquiryRow,
  EnquiryStatus,
} from "../../shared/types";

export const enquiriesRouter = Router();

const KINDS: EnquiryKind[] = ["general", "package", "flight", "hotel", "cab", "visa"];
const STATUSES: EnquiryStatus[] = ["new", "in_progress", "resolved"];

function isKind(v: unknown): v is EnquiryKind {
  return typeof v === "string" && KINDS.some((k) => k === v);
}

function isStatus(v: unknown): v is EnquiryStatus {
  return typeof v === "string" && STATUSES.some((s) => s === v);
}

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Returns the cleaned enquiry, or a message that says what is wrong
function parseEnquiry(raw: unknown): CreateEnquiryRequest | string {
  if (!isRecord(raw)) return "Invalid request";
  if (!isKind(raw.kind)) return "Choose what your enquiry is about";

  const name = clean(raw.name, 100);
  const email = clean(raw.email, 200).toLowerCase();
  const phone = clean(raw.phone, 30);
  const message = clean(raw.message, 2000);

  if (name.length < 2) return "Please enter your name";
  if (!email.includes("@")) return "Please enter a valid email";
  if (message.length < 5) return "Please write a short message";

  const details: Record<string, string> = {};
  if (isRecord(raw.details)) {
    for (const [key, value] of Object.entries(raw.details).slice(0, 10)) {
      const text = clean(value, 200);
      if (text !== "") details[clean(key, 40)] = text;
    }
  }
  return { kind: raw.kind, name, email, phone, message, details };
}

// Public: anyone can send an enquiry
enquiriesRouter.post("/enquiries", async (req, res) => {
  const parsed = parseEnquiry(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("enquiry_insert"), [
      parsed.kind,
      parsed.name,
      parsed.email,
      parsed.phone === "" ? null : parsed.phone,
      parsed.message,
      JSON.stringify(parsed.details),
      null,
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Staff only (the guard is set in routes.ts)
enquiriesRouter.get("/enquiries", async (req, res) => {
  const status = qstr(req.query.status);
  if (status !== null && !isStatus(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  try {
    const result = await pool.query<EnquiryRow>(loadQuery("enquiries_list"), [status]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

enquiriesRouter.post("/enquiries/:id/status", async (req, res) => {
  const id = parseId(req.params.id);
  const body: unknown = req.body;
  const status = isRecord(body) ? body.status : undefined;
  if (id === null || !isStatus(status)) {
    res.status(400).json({ error: "Invalid enquiry or status" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("enquiry_set_status"), [id, status]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Enquiry not found" });
      return;
    }
    res.json({ id, status });
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END