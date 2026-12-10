import express from "express";
import cors from "cors";
import "dotenv/config";
import { pool } from "./db";
import { router } from "./routes";
import { reportsRouter } from "./reports";
import { extrasRouter } from "./extras";
import { authRouter } from "./authRoutes";
import { requireRole } from "./auth";
import type { Customer } from "../../shared/types";

const app = express();
app.use(cors());
app.use(express.json());

const staff = requireRole("admin", "manager", "agent");
const management = requireRole("admin", "manager");

app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query<{ now: Date }>("SELECT NOW() AS now");
    res.json({ ok: true, time: result.rows[0].now });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ ok: false, error: message });
  }
});

app.get("/api/customers", staff, async (_req, res) => {
  const result = await pool.query<Customer>("SELECT * FROM customers ORDER BY id");
  res.json(result.rows);
});

app.use("/api", authRouter);
app.use("/api", router);

// Reports, the monthly sales view and the agent hierarchy are for admin and manager only
app.use(
  ["/api/booking-summary", "/api/monthly-sales", "/api/reports", "/api/agents"],
  management,
);
app.use("/api", reportsRouter);
app.use("/api", extrasRouter);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API running on http://localhost:${port}`));

// END