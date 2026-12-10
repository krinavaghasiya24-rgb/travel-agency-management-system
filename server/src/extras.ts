import { Router } from "express";
import { pool } from "./db";
import { loadQuery } from "./sql";
import type { AgentHierarchyRow, PackageSearchRow } from "../../shared/types";

export const extrasRouter = Router();

function message(err: unknown): string {
  return err instanceof Error ? err.message : "Unknown error";
}

extrasRouter.get("/agents/hierarchy", async (_req, res) => {
  try {
    const result = await pool.query<AgentHierarchyRow>(loadQuery("agent_hierarchy"));
    res.json(result.rows);
  } catch (err: unknown) {
    res.status(500).json({ error: message(err) });
  }
});

extrasRouter.get("/package-search", async (req, res) => {
  const activity = typeof req.query.activity === "string" ? req.query.activity.trim() : "";
  if (activity === "") {
    res.status(400).json({ error: "Type an activity to search for, for example: scuba diving" });
    return;
  }
  try {
    const result = await pool.query<PackageSearchRow>(loadQuery("package_search_activity"), [activity]);
    res.json(result.rows);
  } catch (err: unknown) {
    res.status(500).json({ error: message(err) });
  }
});