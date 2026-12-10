import bcrypt from "bcryptjs";
import { pool } from "./db";

interface Staff {
  email: string;
  role: "admin" | "manager" | "agent";
  password: string;
}

// Development passwords only: change them before showing this to anyone
const STAFF: Staff[] = [
  { email: "admin@travel.test", role: "admin", password: "Admin@12345" },
  { email: "manager@travel.test", role: "manager", password: "Manager@12345" },
  { email: "agent@travel.test", role: "agent", password: "Agent@12345" },
];

async function main(): Promise<void> {
  for (const s of STAFF) {
    const hash = await bcrypt.hash(s.password, 10);
    await pool.query(
      `INSERT INTO users (email, password_hash, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role`,
      [s.email, hash, s.role],
    );
    console.log(`ready: ${s.email} (${s.role})`);
  }
  await pool.query(
    "UPDATE agents SET user_id = (SELECT id FROM users WHERE email = $1) WHERE id = 5",
    ["agent@travel.test"],
  );
  console.log("linked agent@travel.test to agent 5");
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

// END