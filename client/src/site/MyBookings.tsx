import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../api";
import type { MyBookingRow } from "../../../shared/types";

export default function MyBookings() {
  const [rows, setRows] = useState<MyBookingRow[] | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    apiGet<MyBookingRow[]>("/my/bookings")
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [reload]);

  async function cancel(id: number) {
    setError("");
    try {
      await apiPost(`/bookings/${id}/cancel`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="container">
      <h2>My bookings</h2>
      {error && <div className="error">{error}</div>}
      <div className="card">
        {rows && rows.length === 0 && (
          <p className="muted">
            You have no bookings yet. <Link to="/packages">Browse packages</Link>
          </p>
        )}
        {rows && rows.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Id</th><th>Package</th><th>Departure</th><th>Travellers</th>
                  <th>Status</th><th>Total</th><th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.package_name}</td>
                    <td>{b.start_date}</td>
                    <td>{b.num_travellers}</td>
                    <td>{b.status}</td>
                    <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                    <td>
                      {(b.status === "pending" || b.status === "confirmed") && (
                        <button className="btn bad" onClick={() => void cancel(b.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// END