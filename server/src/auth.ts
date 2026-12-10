import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, isRecord, parseId } from "./http";
import type { AuthUser, Role } from "../../shared/types";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing in server/.env");
  return secret;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(user, getSecret(), { expiresIn: "7d" });
}

function toAuthUser(v: unknown): AuthUser | null {
  if (!isRecord(v)) return null;
  const { id, email, name, role, customer_id, agent_id } = v;
  if (typeof id !== "number" || typeof email !== "string") return null;
  if (role !== "admin" && role !== "manager" && role !== "agent" && role !== "customer") {
    return null;
  }
  return {
    id,
    email,
    name: typeof name === "string" ? name : email,
    role,
    customer_id: typeof customer_id === "number" ? customer_id : null,
    agent_id: typeof agent_id === "number" ? agent_id : null,
  };
}

export function getUser(res: Response): AuthUser | null {
  const user: unknown = res.locals.user;
  return toAuthUser(user);
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (token === "") {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  try {
    const user = toAuthUser(jwt.verify(token, getSecret()));
    if (!user) {
      res.status(401).json({ error: "Please log in again" });
      return;
    }
    res.locals.user = user;
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    requireAuth(req, res, () => {
      const user = getUser(res);
      if (!user || !roles.includes(user.role)) {
        res.status(403).json({ error: "You do not have permission to do that" });
        return;
      }
      next();
    });
  };
}

// Customers can only book for themselves; agents are recorded as the booking agent.
export function customerBookingGuard(req: Request, res: Response, next: NextFunction): void {
  const user = getUser(res);
  if (!user) {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  const body: Record<string, unknown> = isRecord(req.body) ? { ...req.body } : {};
  if (user.role === "customer") {
    if (user.customer_id === null) {
      res.status(403).json({ error: "This account has no customer profile" });
      return;
    }
    body.customer_id = user.customer_id;
    body.agent_id = null;
  } else if (user.role === "agent" && user.agent_id !== null) {
    body.agent_id = user.agent_id;
  }
  req.body = body;
  next();
}

// Customers can only cancel their own bookings; staff can cancel any.
export async function cancelGuard(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = getUser(res);
  if (!user) {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  if (user.role !== "customer") {
    next();
    return;
  }
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid booking id" });
    return;
  }
  try {
    const owner = await pool.query<{ customer_id: number }>(loadQuery("booking_owner"), [id]);
    if (owner.rows.length === 0) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }
    if (owner.rows[0].customer_id !== user.customer_id) {
      res.status(403).json({ error: "That is not your booking" });
      return;
    }
    next();
  } catch (err: unknown) {
    fail(res, err);
  }
}

// END