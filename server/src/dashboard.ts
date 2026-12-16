import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail } from "./http";
import type {
  CountPoint,
  DashboardData,
  DashboardTotals,
  MonthRevenuePoint,
  RecentBookingRow,
} from "../../shared/types";

export const dashboardRouter = Router();

dashboardRouter.get("/dashboard", async (_req, res) => {
  try {
    const [totals, monthly, destinations, statuses, recent] = await Promise.all([
      pool.query<DashboardTotals>(loadQuery("dashboard_totals")),
      pool.query<MonthRevenuePoint>(loadQuery("dashboard_monthly")),
      pool.query<CountPoint>(loadQuery("dashboard_destinations")),
      pool.query<CountPoint>(loadQuery("dashboard_statuses")),
      pool.query<RecentBookingRow>(loadQuery("dashboard_recent")),
    ]);
    const body: DashboardData = {
      totals: totals.rows[0],
      monthly: monthly.rows,
      destinations: destinations.rows,
      statuses: statuses.rows,
      recent: recent.rows,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END