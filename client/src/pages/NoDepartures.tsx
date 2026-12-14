import { useEffect, useState } from "react";
import { apiGet, errorMessage } from "../api";
import type { PackageSummary } from "../../../shared/types";

export default function NoDepartures() {
  const [rows, setRows] = useState<PackageSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<PackageSummary[]>("/packages/without-departures")
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  return (
    <div className="card">
      <h3>Packages with no departures</h3>
      <p className="muted">These packages cannot be booked yet. Add a departure to each one.</p>
      {error && <div className="error">{error}</div>}
      {rows && rows.length === 0 && <p className="muted">Every package has at least one departure.</p>}
      {rows && rows.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Id</th><th>Name</th><th>Days</th><th>Price</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.duration_days}</td>
                  <td>₹{Number(p.base_price).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// END