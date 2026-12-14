import type { Response } from "express";

export function qstr(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

export function qint(v: unknown, fallback: number): number {
  const n = typeof v === "string" ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function parseId(v: unknown): number | null {
  const n = typeof v === "string" ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function posInt(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

export function between(n: number, min: number, max: number): boolean {
  return Math.min(Math.max(n, min), max) === n;
}

export function pgCode(err: unknown): string | null {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}

function friendlyError(err: unknown): { status: number; message: string } {
  switch (pgCode(err)) {
    case "23505":
      return { status: 409, message: "That value already exists (it must be unique)." };
    case "23503":
      return { status: 409, message: "This refers to a missing record, or one still in use." };
    case "23514":
      return { status: 400, message: "A value is not allowed (a check rule failed)." };
    case "23502":
      return { status: 400, message: "A required value is missing." };
    default:
      return { status: 500, message: err instanceof Error ? err.message : "Unknown error" };
  }
}

export function fail(res: Response, err: unknown): void {
  const { status, message } = friendlyError(err);
  res.status(status).json({ error: message });
}

// END