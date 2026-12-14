import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { between, fail, isRecord, parseId, pgCode, qint, qstr } from "./http";
import type { CouponCheck, CouponInput, CouponRow, OfferRow } from "../../shared/types";

export const couponsRouter = Router();

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parseCoupon(raw: unknown): CouponInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const code = text(raw.code, 20).toUpperCase();
  const kind = raw.kind;
  const value = raw.value;
  const minAmount = raw.min_amount;

  if (!/^[A-Z0-9]{3,20}$/.test(code)) return "Code must be 3 to 20 letters or numbers";
  if (kind !== "percent" && kind !== "fixed") return "Choose percent or fixed";
  if (typeof value !== "number" || !Number.isFinite(value)) return "Enter the discount value";
  if (kind === "percent" && !between(value, 1, 100)) {
    return "A percentage must be between 1 and 100";
  }
  if (kind === "fixed" && !between(value, 1, 1000000)) {
    return "A fixed discount must be between 1 and 10,00,000 rupees";
  }
  if (typeof minAmount !== "number" || !between(minAmount, 0, 10000000)) {
    return "Minimum booking amount must be 0 or more";
  }

  let maxUses: number | null = null;
  const uses = raw.max_uses;
  if (uses !== null && uses !== undefined) {
    if (typeof uses !== "number" || !Number.isInteger(uses) || !between(uses, 1, 1000000)) {
      return "Usage limit must be a whole number, or empty for unlimited";
    }
    maxUses = uses;
  }

  let expires: string | null = null;
  const date = raw.expires_on;
  if (date !== null && date !== undefined && date !== "") {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
      return "Choose a valid expiry date";
    }
    expires = date;
  }

  return {
    code,
    description: text(raw.description, 120),
    kind,
    value,
    min_amount: minAmount,
    max_uses: maxUses,
    expires_on: expires,
    show_on_site: raw.show_on_site === true,
  };
}

// Customers: check a code against a departure and traveller count
couponsRouter.get("/coupons/check", async (req, res) => {
  const departureId = parseId(qstr(req.query.departure_id));
  const travellers = qint(req.query.travellers, 1);
  const code = qstr(req.query.code);
  if (departureId === null || code === null || travellers > 10) {
    res.status(400).json({ error: "Enter a coupon code" });
    return;
  }
  try {
    const result = await pool.query<CouponCheck>(loadQuery("coupon_check"), [
      departureId,
      travellers,
      code,
    ]);
    res.json(result.rows[0]);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Public: offers shown on the home page
couponsRouter.get("/offers", async (_req, res) => {
  try {
    const result = await pool.query<OfferRow>(loadQuery("offers_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Staff (the guard is set in routes.ts)
couponsRouter.get("/manage/coupons", async (_req, res) => {
  try {
    const result = await pool.query<CouponRow>(loadQuery("coupons_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

couponsRouter.post("/manage/coupons", async (req, res) => {
  const parsed = parseCoupon(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("coupon_insert"), [
      parsed.code,
      parsed.description,
      parsed.kind,
      parsed.value.toFixed(2),
      parsed.min_amount.toFixed(2),
      parsed.max_uses,
      parsed.expires_on,
      parsed.show_on_site,
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    if (pgCode(err) === "23505") {
      res.status(409).json({ error: "A coupon with this code already exists." });
      return;
    }
    fail(res, err);
  }
});

couponsRouter.post("/manage/coupons/:id/active", async (req, res) => {
  const id = parseId(req.params.id);
  const body: unknown = req.body;
  const active = isRecord(body) ? body.active : undefined;
  if (id === null || typeof active !== "boolean") {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("coupon_set_active"), [id, active]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Coupon not found" });
      return;
    }
    res.json({ id, active });
  } catch (err: unknown) {
    fail(res, err);
  }
});

couponsRouter.post("/manage/coupons/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid coupon id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("coupon_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(409).json({
        error: "This coupon was used by a booking (or does not exist). Deactivate it instead.",
      });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END