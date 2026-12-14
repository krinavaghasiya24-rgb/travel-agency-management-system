import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { between, fail, isRecord, parseId, pgCode, posInt } from "./http";
import type {
  DepartureInput,
  DestinationOption,
  ManagedDeparture,
  ManagedPackage,
  PackageInput,
} from "../../shared/types";

export const manageRouter = Router();

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function textList(v: unknown, maxItems: number): string[] {
  if (!Array.isArray(v)) return [];
  const items: unknown[] = v;
  const out: string[] = [];
  for (const item of items.slice(0, maxItems)) {
    const t = text(item, 60);
    if (t !== "" && !out.includes(t)) out.push(t);
  }
  return out;
}

// Returns the cleaned package, or a message that says what is wrong
function parsePackage(raw: unknown): PackageInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const name = text(raw.name, 120);
  const days = raw.duration_days;
  const price = raw.base_price;

  if (name.length === 0 || name.length === 1) return "Please enter a package name";
  if (typeof days !== "number" || !Number.isInteger(days)) {
    return "Duration must be a whole number of days";
  }
  if (!between(days, 1, 60)) return "Duration must be between 1 and 60 days";
  if (typeof price !== "number" || !Number.isFinite(price)) return "Enter the price per person";
  if (!between(price, 1, 10000000)) return "Price must be between 1 and 1,00,00,000";

  const ids: number[] = [];
  if (Array.isArray(raw.destination_ids)) {
    const list: unknown[] = raw.destination_ids;
    for (const v of list) {
      const id = posInt(v);
      if (id !== null && !ids.includes(id)) ids.push(id);
    }
  }
  if (ids.length === 0) return "Choose at least one destination";
  if (ids.length > 10) return "Choose at most 10 destinations";

  return {
    name,
    duration_days: days,
    base_price: price,
    activities: textList(raw.activities, 12),
    inclusions: textList(raw.inclusions, 12),
    destination_ids: ids,
  };
}

function parseDeparture(raw: unknown, needPackage: boolean): DepartureInput | string {
  if (!isRecord(raw)) return "Invalid request";
  const packageId = needPackage ? posInt(raw.package_id) : 1;
  const date = typeof raw.start_date === "string" ? raw.start_date : "";
  const capacity = raw.capacity;
  const price = raw.price_per_person;

  if (packageId === null) return "Choose a package";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    return "Choose a valid start date";
  }
  if (typeof capacity !== "number" || !Number.isInteger(capacity)) {
    return "Capacity must be a whole number";
  }
  if (!between(capacity, 1, 500)) return "Capacity must be between 1 and 500 seats";
  if (typeof price !== "number" || !Number.isFinite(price)) return "Enter the price per person";
  if (!between(price, 1, 10000000)) return "Price must be between 1 and 1,00,00,000";

  return { package_id: packageId, start_date: date, capacity, price_per_person: price };
}

// Saves a package and its destinations together. Returns null when the package does not exist.
async function savePackage(id: number | null, input: PackageInput): Promise<number | null> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const itinerary = JSON.stringify({
      activities: input.activities,
      inclusions: input.inclusions,
    });
    const price = input.base_price.toFixed(2);

    let packageId: number;
    if (id === null) {
      const created = await client.query<{ id: number }>(loadQuery("package_insert"), [
        input.name,
        input.duration_days,
        price,
        itinerary,
      ]);
      packageId = created.rows[0].id;
    } else {
      const updated = await client.query<{ id: number }>(loadQuery("package_update"), [
        id,
        input.name,
        input.duration_days,
        price,
        itinerary,
      ]);
      if (updated.rows.length === 0) {
        await client.query("ROLLBACK");
        return null;
      }
      packageId = id;
      await client.query(loadQuery("package_destinations_delete"), [packageId]);
    }

    const count = input.destination_ids.length;
    for (let i = 0; i !== count; i++) {
      const day = 1 + Math.floor((i * input.duration_days) / count);
      await client.query(loadQuery("package_destination_insert"), [
        packageId,
        input.destination_ids[i],
        day,
      ]);
    }
    await client.query("COMMIT");
    return packageId;
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

// ---------- Packages ----------

manageRouter.get("/manage/destinations", async (_req, res) => {
  try {
    const result = await pool.query<DestinationOption>(loadQuery("destinations_options"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.get("/manage/packages", async (_req, res) => {
  try {
    const result = await pool.query<ManagedPackage>(loadQuery("managed_packages_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/packages", async (req, res) => {
  const parsed = parsePackage(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const id = await savePackage(null, parsed);
    res.status(201).json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/packages/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const parsed = parsePackage(req.body);
  if (id === null) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const saved = await savePackage(id, parsed);
    if (saved === null) {
      res.status(404).json({ error: "Package not found" });
      return;
    }
    res.json({ id: saved });
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/packages/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("package_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Package not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    if (pgCode(err) === "23503") {
      res.status(409).json({
        error: "This package has departures or bookings, so it cannot be deleted.",
      });
      return;
    }
    fail(res, err);
  }
});

// ---------- Departures ----------

manageRouter.get("/manage/packages/:id/departures", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  try {
    const result = await pool.query<ManagedDeparture>(loadQuery("managed_departures_list"), [id]);
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/departures", async (req, res) => {
  const parsed = parseDeparture(req.body, true);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("departure_insert"), [
      parsed.package_id,
      parsed.start_date,
      parsed.capacity,
      parsed.price_per_person.toFixed(2),
    ]);
    res.status(201).json({ id: result.rows[0].id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/departures/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const parsed = parseDeparture(req.body, false);
  if (id === null) {
    res.status(400).json({ error: "Invalid departure id" });
    return;
  }
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("departure_update"), [
      id,
      parsed.start_date,
      parsed.capacity,
      parsed.price_per_person.toFixed(2),
    ]);
    if (result.rows.length === 0) {
      res.status(409).json({
        error: "Capacity cannot be lower than the seats already booked (or the departure was not found).",
      });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    fail(res, err);
  }
});

manageRouter.post("/manage/departures/:id/delete", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid departure id" });
    return;
  }
  try {
    const result = await pool.query<{ id: number }>(loadQuery("departure_delete"), [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: "Departure not found" });
      return;
    }
    res.json({ id });
  } catch (err: unknown) {
    if (pgCode(err) === "23503") {
      res.status(409).json({
        error: "This departure has bookings (cancelled ones are kept as records), so it cannot be deleted.",
      });
      return;
    }
    fail(res, err);
  }
});

// END