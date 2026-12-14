import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { between, fail, isRecord, parseId, pgCode, posInt } from "./http";
import { getUser, requireAuth } from "./auth";
import type {
  BookingStatusChange,
  CreateReviewRequest,
  FeaturedReview,
  PackageReviewRow,
  PackageReviews,
  ReviewSummary,
} from "../../shared/types";

export const reviewsRouter = Router();

interface ReviewCheck {
  customer_id: number;
  status: string;
  reviewed: boolean;
}

function parseReview(raw: unknown): CreateReviewRequest | string {
  if (!isRecord(raw)) return "Invalid request";
  const bookingId = posInt(raw.booking_id);
  const rating = raw.rating;
  const comment = typeof raw.comment === "string" ? raw.comment.trim().slice(0, 1000) : "";
  if (bookingId === null) return "Choose a booking to review";
  if (typeof rating !== "number" || !Number.isInteger(rating) || !between(rating, 1, 5)) {
    return "Choose a rating from 1 to 5 stars";
  }
  return { booking_id: bookingId, rating, comment };
}

// Public: rating summary and latest reviews for one package
reviewsRouter.get("/packages/:id/reviews", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  try {
    const [summary, rows] = await Promise.all([
      pool.query<ReviewSummary>(loadQuery("package_review_summary"), [id]),
      pool.query<PackageReviewRow>(loadQuery("package_reviews"), [id]),
    ]);
    const body: PackageReviews = { summary: summary.rows[0], rows: rows.rows };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Public: the latest good reviews for the home page
reviewsRouter.get("/reviews/featured", async (_req, res) => {
  try {
    const result = await pool.query<FeaturedReview>(loadQuery("reviews_featured"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// A customer reviews one of their own completed bookings
reviewsRouter.post("/my/reviews", requireAuth, async (req, res) => {
  const user = getUser(res);
  if (!user || user.role !== "customer" || user.customer_id === null) {
    res.status(403).json({ error: "Only customers can leave reviews" });
    return;
  }
  const parsed = parseReview(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const check = await pool.query<ReviewCheck>(loadQuery("review_check"), [parsed.booking_id]);
    if (check.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    const booking = check.rows[0];
    if (booking.customer_id !== user.customer_id) {
      res.status(403).json({ error: "That is not your booking" });
      return;
    }
    if (booking.status !== "completed") {
      res.status(409).json({ error: "You can review a trip after it is completed" });
      return;
    }
    if (booking.reviewed) {
      res.status(409).json({ error: "You already reviewed this trip" });
      return;
    }
    const comment = parsed.comment === "" ? null : parsed.comment;
    const created = await pool.query<{ id: number }>(loadQuery("review_insert"), [
      parsed.booking_id,
      parsed.rating,
      comment,
    ]);
    res.status(201).json({ id: created.rows[0].id });
  } catch (err: unknown) {
    if (pgCode(err) === "23505") {
      res.status(409).json({ error: "You already reviewed this trip" });
      return;
    }
    fail(res, err);
  }
});

// Staff: mark a confirmed booking as completed once its trip has started
reviewsRouter.post("/bookings/:id/complete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("booking_complete"), [id]);
    if (result.rows.length === 0) {
      res.status(409).json({
        error: "Only a confirmed booking whose trip has started can be marked completed",
      });
      return;
    }
    const body: BookingStatusChange = { booking_id: id, status: "completed" };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END