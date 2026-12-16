import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import Packages from "./Packages";
import ManagePackages from "./ManagePackages";
import Bookings from "./Bookings";
import Customers from "./Customers";
import Coupons from "./Coupons";
import Vendors from "./Vendors";
import DataTools from "./DataTools";
import Enquiries from "./Enquiries";
import Reports from "./Reports";
import Audit from "./Audit";
import Explore from "./Explore";
import { useAuth } from "../auth";
import type { Role } from "../../../shared/types";

type Tab =
  | "dashboard"
  | "bookings"
  | "newbooking"
  | "customers"
  | "manage"
  | "coupons"
  | "vendors"
  | "enquiries"
  | "reports"
  | "explore"
  | "audit"
  | "tools";

const ALL: { id: Tab; label: string; roles: Role[] }[] = [
  { id: "dashboard", label: "Dashboard", roles: ["admin", "manager"] },
  { id: "bookings", label: "Bookings", roles: ["admin", "manager", "agent"] },
  { id: "newbooking", label: "New booking", roles: ["admin", "manager", "agent"] },
  { id: "customers", label: "Customers", roles: ["admin", "manager", "agent"] },
  { id: "manage", label: "Manage packages", roles: ["admin", "manager"] },
  { id: "coupons", label: "Coupons", roles: ["admin", "manager"] },
  { id: "vendors", label: "Vendors", roles: ["admin", "manager"] },
  { id: "enquiries", label: "Enquiries", roles: ["admin", "manager", "agent"] },
  { id: "reports", label: "Reports", roles: ["admin", "manager"] },
  { id: "explore", label: "Explore", roles: ["admin", "manager"] },
  { id: "audit", label: "Audit log", roles: ["admin", "manager"] },
  { id: "tools", label: "Agents & cleanup", roles: ["admin"] },
];

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");

  const tabs = ALL.filter((t) => user !== null && t.roles.includes(user.role));
  const current = tabs.some((t) => t.id === tab) ? tab : tabs[0]?.id;

  function signOut() {
    logout();
    navigate("/");
  }

  return (
    <>
      <div className="admin-bar">
        <strong>Staff panel{user ? ` · ${user.role}` : ""}</strong>
        <div className="admin-tabs">
          {tabs.map((t) => (
            <button key={t.id} className={current === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <Link to="/">← Back to website</Link>
        <button className="btn" onClick={signOut}>Log out</button>
      </div>
      <main className="container">
        {current === "dashboard" && <Dashboard />}
        {current === "bookings" && <Bookings />}
        {current === "newbooking" && <Packages />}
        {current === "customers" && <Customers />}
        {current === "manage" && <ManagePackages />}
        {current === "coupons" && <Coupons />}
        {current === "vendors" && <Vendors />}
        {current === "enquiries" && <Enquiries />}
        {current === "reports" && <Reports />}
        {current === "explore" && <Explore />}
        {current === "audit" && <Audit />}
        {current === "tools" && <DataTools />}
      </main>
    </>
  );
}

// END