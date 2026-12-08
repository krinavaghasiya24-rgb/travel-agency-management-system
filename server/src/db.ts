import { Pool, types } from "pg";
import "dotenv/config";

// BIGINT -> number, DATE and TIMESTAMPTZ -> string. NUMERIC stays a string, which is safe for money.
types.setTypeParser(20, (v: string) => parseInt(v, 10));
types.setTypeParser(1082, (v: string) => v);
types.setTypeParser(1184, (v: string) => v);

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });