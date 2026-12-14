import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiGet, errorMessage } from "../api";
import type { DashboardData } from "../../../shared/types";

const COLORS = ["#9fd8d2", "#ffb8a0", "#cdbff2", "#a9cff0", "#f7c6d5", "#ffe2a0"];

function rupees(value: string | number): string {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function Stat(props: { icon: string; label: string; value: string; tint: string }) {
  return (
    <div className="card" style={{ background: props.tint, marginBottom: 0 }}>
      <div style={{ fontSize: 26 }}>{props.icon}</div>
      <div style={{ fontSize: 26, fontWeight: 700 }}>{props.value}</div>
      <div style={{ color: "#5d6980", fontSize: 14 }}>{props.label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<DashboardData>("/dashboard")
      .then(setData)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p>Loading dashboard…</p>;

  const t = data.totals;
  const monthly = data.monthly.map((m) => ({ label: m.label, revenue: Number(m.revenue) }));
  const statuses = data.statuses.map((s) => ({ name: s.label, value: s.bookings }));

  return (
    <div>
      <h2>Dashboard</h2>

      <div className="grid" style={{ marginBottom: 20 }}>
        <Stat icon="🧳" label="Active bookings" value={String(t.bookings)} tint="var(--mint)" />
        <Stat icon="💰" label="Revenue (confirmed + completed)" value={rupees(t.revenue)} tint="var(--butter)" />
        <Stat icon="💳" label="Payments collected" value={rupees(t.collected)} tint="var(--sky)" />
        <Stat icon="⏳" label="Pending bookings" value={String(t.pending)} tint="var(--pink)" />
        <Stat icon="✉️" label="New enquiries" value={String(t.new_enquiries)} tint="var(--lavender)" />
        <Stat icon="👥" label="Customers" value={String(t.customers)} tint="var(--mint)" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 20 }}>
        <div className="card">
          <h3>Revenue by month</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ece7e2" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => "₹" + Math.round(Number(v) / 1000) + "k"} />
                <Tooltip formatter={(value) => rupees(Number(value))} />
                <Bar dataKey="revenue" fill="#9fd8d2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Popular destinations</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={data.destinations} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ece7e2" />
                <XAxis type="number" fontSize={12} />
                <YAxis type="category" dataKey="label" width={80} fontSize={12} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#ffb8a0" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3>Bookings by status</h3>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statuses} dataKey="value" nameKey="name" outerRadius={90} label>
                  {statuses.map((s, i) => (
                    <Cell key={s.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Recent bookings</h3>
        <p className="muted">Read from the v_booking_summary database view.</p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Id</th><th>Customer</th><th>Package</th><th>Status</th>
                <th>Total</th><th>Paid</th><th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {data.recent.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.customer_name}</td>
                  <td>{r.package_name}</td>
                  <td>{r.status}</td>
                  <td>{rupees(r.total_price)}</td>
                  <td>{rupees(r.amount_paid)}</td>
                  <td>{rupees(r.balance_due)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// END