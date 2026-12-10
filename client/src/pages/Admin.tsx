import { useState } from "react";
import { Link } from "react-router-dom";
import Packages from "./Packages";
import Bookings from "./Bookings";
import Reports from "./Reports";
import Audit from "./Audit";
import Explore from "./Explore";

type Tab = "packages" | "bookings" | "reports" | "explore" | "audit";

const TABS: { id: Tab; label: string }[] = [
  { id: "packages", label: "Packages" },
  { id: "bookings", label: "Bookings" },
  { id: "reports", label: "Reports" },
  { id: "explore", label: "Explore" },
  { id: "audit", label: "Audit log" },
];

export default function Admin() {
  const [tab, setTab] = useState<Tab>("bookings");
  return (
    <>
      <div className="admin-bar">
        <strong>Staff panel</strong>
        <div className="admin-tabs">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <Link to="/">← Back to website</Link>
      </div>
      <main className="container">
        {tab === "packages" && <Packages />}
        {tab === "bookings" && <Bookings />}
        {tab === "reports" && <Reports />}
        {tab === "explore" && <Explore />}
        {tab === "audit" && <Audit />}
      </main>
    </>
  );
}