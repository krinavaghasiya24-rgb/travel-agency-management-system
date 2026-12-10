import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail, qint } from "./http";
import type { AuditLogEntry, Paginated } from "../../shared/types";

export const auditRouter = Router();

auditRouter.get("/audit", async (req, res) => {
  const page = qint(req.query.page, 1);
  const pageSize = Math.min(qint(req.query.page_size, 20), 100);
  try {
    const result = await pool.query<AuditLogEntry & { total_count: number }>(
      loadQuery("audit_list"),
      [pageSize, (page - 1) * pageSize],
    );
    const body: Paginated<AuditLogEntry> = {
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

// END