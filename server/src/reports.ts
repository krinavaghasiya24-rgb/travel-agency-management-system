import { Router } from "express";
import type { Response } from "express";
import type { QueryResultRow } from "pg";
import { pool } from "./db";
import { loadQuery } from "./sql";
import type {
  BookingSummaryRow,
  MonthlySalesRow,
  Paginated,
  RevenueByDestinationRow,
  MonthlyGrowthRow,
  AgentLeaderboardRow,
  RepeatCustomerRate,
  FrequentCustomerRow,
  PackageUtilisationRow,
  DepartureUtilisationRow,
  SeatUtilisationReport,
  PackageRatingRow,
} from "../../shared/types";

export const reportsRouter = Router();

function qint(v: unknown, fallback: number): number {
  const n = typeof v === "string" ? parseInt(v, 10) : NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function fail(res: Response, err: unknown): void {
  const message = err instanceof Error ? err.message : "Unknown error";
  res.status(500).json({ error: message });
}

// Registers a GET route that runs one .sql file and returns its rows as JSON
function listRoute<T extends QueryResultRow>(path: string, file: string): void {
  reportsRouter.get(path, async (_req, res) => {
    try {
      const result = await pool.query<T>(loadQuery(file));
      res.json(result.rows);
    } catch (err: unknown) {
      fail(res, err);
    }
  });
}

reportsRouter.get("/booking-summary", async (req, res) => {
  const page = qint(req.query.page, 1);
  const pageSize = Math.min(qint(req.query.page_size, 20), 100);
  try {
    const result = await pool.query<BookingSummaryRow & { total_count: number }>(
      loadQuery("booking_summary_list"),
      [pageSize, (page - 1) * pageSize],
    );
    const body: Paginated<BookingSummaryRow> = {
      rows: result.rows.map(({ total_count, ...row }) => row),
      total: result.rows[0]?.total_count ?? 0,
      page,
      page_size: pageSize,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

reportsRouter.get("/monthly-sales", async (_req, res) => {
  try {
    const result = await pool.query<MonthlySalesRow>(loadQuery("monthly_sales_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

reportsRouter.post("/monthly-sales/refresh", async (_req, res) => {
  try {
    await pool.query(loadQuery("refresh_monthly_sales"));
    const result = await pool.query<MonthlySalesRow>(loadQuery("monthly_sales_list"));
    res.json(result.rows);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// The six reports
listRoute<RevenueByDestinationRow>("/reports/revenue-by-destination", "report_revenue_by_destination");
listRoute<MonthlyGrowthRow>("/reports/monthly-growth", "report_monthly_growth");
listRoute<AgentLeaderboardRow>("/reports/agent-leaderboard", "report_agent_leaderboard");
listRoute<FrequentCustomerRow>("/reports/frequent-customers", "report_frequent_customers");
listRoute<PackageRatingRow>("/reports/package-ratings", "report_package_ratings");

reportsRouter.get("/reports/repeat-customers", async (_req, res) => {
  try {
    const result = await pool.query<RepeatCustomerRate>(loadQuery("report_repeat_customer_rate"));
    res.json(result.rows[0]);
  } catch (err: unknown) {
    fail(res, err);
  }
});

reportsRouter.get("/reports/seat-utilisation", async (_req, res) => {
  try {
    const [byPackage, byDeparture] = await Promise.all([
      pool.query<PackageUtilisationRow>(loadQuery("report_seat_utilisation_packages")),
      pool.query<DepartureUtilisationRow>(loadQuery("report_seat_utilisation_departures")),
    ]);
    const body: SeatUtilisationReport = {
      by_package: byPackage.rows,
      by_departure: byDeparture.rows,
    };
    res.json(body);
  } catch (err: unknown) {
    fail(res, err);
  }
});

// CSV export: only reports in this list can be downloaded
const EXPORTS = new Map<string, string>([
  ["revenue-by-destination", "report_revenue_by_destination"],
  ["monthly-growth", "report_monthly_growth"],
  ["agent-leaderboard", "report_agent_leaderboard"],
  ["repeat-customers", "report_repeat_customer_rate"],
  ["frequent-customers", "report_frequent_customers"],
  ["seat-utilisation-packages", "report_seat_utilisation_packages"],
  ["seat-utilisation-departures", "report_seat_utilisation_departures"],
  ["package-ratings", "report_package_ratings"],
]);

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(headers: string[], rows: Record<string, unknown>[]): string {
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvCell(row[h])).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

reportsRouter.get("/reports/export/:name", async (req, res) => {
  const name = req.params.name;
  const file = EXPORTS.get(name);
  if (!file) {
    res.status(404).json({ error: "Unknown report" });
    return;
  }
  try {
    const result = await pool.query<Record<string, unknown>>(loadQuery(file));
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${name}.csv"`);
    res.send(toCsv(result.fields.map((f) => f.name), result.rows));
  } catch (err: unknown) {
    fail(res, err);
  }
});