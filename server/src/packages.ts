import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, parseId } from "./http";
import type {
  PackageSummary,
  PackageCardTyped,
  PackageDestinationRow,
  DepartureRow,
  PackageDetail,
  TravelPackage,
} from "../../shared/types";

export const packagesRouter = Router();

packagesRouter.get("/packages", async (_req, res) => {
  try {
    const result = await pool.query<PackageCardTyped>(loadQuery("packages_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// Must come before /packages/:id
packagesRouter.get("/packages/without-departures", async (_req, res) => {
  try {
    const result = await pool.query<PackageSummary>(loadQuery("packages_without_departures"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

packagesRouter.get("/packages/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid package id" });
    return;
  }
  try {
    const pkg = await pool.query<TravelPackage>(loadQuery("package_by_id"), [id]);
    if (pkg.rows.length === 0) {
      res.status(404).json({ error: "Package not found" });
      return;
    }
    const [dest, deps] = await Promise.all([
      pool.query<PackageDestinationRow>(loadQuery("package_destinations_list"), [id]),
      pool.query<DepartureRow>(loadQuery("package_upcoming_departures"), [id]),
    ]);
    const body: PackageDetail = {
      package: pkg.rows[0],
      destinations: dest.rows,
      departures: deps.rows,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END