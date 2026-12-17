import { pool } from "./db";
import { isRecord } from "./http";

const BASE = "http://localhost:4000";


import "dotenv/config";

async function login(): Promise<string> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  }

  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data: unknown = await res.json();

  if (!isRecord(data) || typeof data.token !== "string") {
    throw new Error("Login failed. Run npm run create-staff first.");
  }

  return data.token;
}


async function book(token: string, customerId: number, departureId: number): Promise<number> {
  const res = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      customer_id: customerId,
      departure_id: departureId,
      travellers: [{ traveller_name: `Test Traveller ${customerId}`, age: 30 }],
    }),
  });
  const data: unknown = await res.json();
  console.log(`customer ${customerId} -> HTTP ${res.status}`, JSON.stringify(data));
  return res.status;
}

async function main(): Promise<void> {
  const token = await login();

  const created = await pool.query<{ id: number }>(
    `INSERT INTO departures (package_id, start_date, capacity, seats_booked, price_per_person)
     VALUES (1, CURRENT_DATE + 30, 3, 2, 18000)
     RETURNING id`,
  );
  const departureId = created.rows[0].id;
  console.log(`Created departure ${departureId} with exactly 1 seat left.`);
  console.log("Sending two booking requests at the same moment...");

  const statuses = await Promise.all([
    book(token, 1, departureId),
    book(token, 2, departureId),
  ]);

  const final = await pool.query<{ seats_booked: number; capacity: number }>(
    "SELECT seats_booked, capacity FROM departures WHERE id = $1",
    [departureId],
  );
  const row = final.rows[0];
  console.log(`Final seats: ${row.seats_booked} of ${row.capacity}`);

  const wins = statuses.filter((s) => s === 201).length;
  const rejects = statuses.filter((s) => s === 409).length;
  console.log(wins === 1 && rejects === 1 ? "PASS: only one booking succeeded" : "FAIL");
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

// END