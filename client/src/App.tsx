import { useState } from "react";
import Packages from "./pages/Packages";
import Bookings from "./pages/Bookings";
import Reports from "./pages/Reports";
import Audit from "./pages/Audit";

type Tab = "packages" | "bookings" | "reports" | "audit";

const TABS: { id: Tab; label: string }[] = [
  { id: "packages", label: "Packages" },
  { id: "bookings", label: "Bookings" },
  { id: "reports", label: "Reports" },
  { id: "audit", label: "Audit log" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("packages");
  return (
    <>
      <header>
        <h1>Travel Agency Management</h1>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "packages" && <Packages />}
        {tab === "bookings" && <Bookings />}
        {tab === "reports" && <Reports />}
        {tab === "audit" && <Audit />}
      </main>
    </>
  );
}