import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, parseId } from "./http";
import type {
  Destination,
  DestinationCard,
  DestinationDetail,
  PackageCardTyped,
} from "../../shared/types";

export const destinationsRouter = Router();

destinationsRouter.get("/destinations", async (_req, res) => {
  try {
    const result = await pool.query<DestinationCard>(loadQuery("destinations_public"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

destinationsRouter.get("/destinations/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid destination id" });
    return;
  }
  try {
    const found = await pool.query<Destination>(loadQuery("destination_by_id"), [id]);
    if (found.rows.length === 0) {
      res.status(404).json({ error: "Destination not found" });
      return;
    }
    const packages = await pool.query<PackageCardTyped>(loadQuery("destination_packages"), [id]);
    const body: DestinationDetail = { destination: found.rows[0], packages: packages.rows };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END