import fs from "fs";
import path from "path";
import { pool } from "./db";

async function seed(): Promise<void> {
  const file = path.join(__dirname, "..", "..", "db", "seed.sql");
  const sql = fs.readFileSync(file, "utf8");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("COMMIT");
    console.log("seed complete");
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

seed()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
