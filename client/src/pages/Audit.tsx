import { useEffect, useState } from "react";
import { apiGet, errorMessage } from "../api";
import { Table } from "../Table";
import type { AuditLogEntry, Paginated } from "../../../shared/types";

export default function Audit() {
  const [data, setData] = useState<Paginated<AuditLogEntry> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<Paginated<AuditLogEntry>>("/audit")
      .then(setData)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  return (
    <div>
      <h2>Audit log</h2>
      <p className="muted">Every booking status change is written here by a database trigger.</p>
      {error && <div className="error">{error}</div>}
      <div className="card">{data && <Table rows={data.rows} />}</div>
    </div>
  );
}