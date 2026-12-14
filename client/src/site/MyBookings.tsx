import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../api";
import ReviewForm from "./ReviewForm";
import type { MyBookingReviewRow } from "../../../shared/types";

export default function MyBookings() {
  const [rows, setRows] = useState<MyBookingReviewRow[] | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [reviewing, setReviewing] = useState<MyBookingReviewRow | null>(null);

  useEffect(() => {
    apiGet<MyBookingReviewRow[]>("/my/bookings")
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [reload]);

  async function cancel(id: number) {
    setError("");
    setMessage("");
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
      {message && <div className="success">{message}</div>}

      {reviewing && (
        <ReviewForm
          key={reviewing.id}
          bookingId={reviewing.id}
          packageName={reviewing.package_name}
          onCancel={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            setMessage("Thank you for your review!");
            setReload((n) => n + 1);
          }}
        />
      )}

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
                      <Link to={`/booking/${b.id}`} className="btn">Details</Link>{" "}
                      {b.status === "completed" && !b.reviewed && (
                        <button className="btn accent" onClick={() => setReviewing(b)}>
                          Write a review
                        </button>
                      )}
                      {b.status === "completed" && b.reviewed && (
                        <span className="muted">Reviewed ✓</span>
                      )}{" "}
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