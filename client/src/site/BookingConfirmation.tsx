import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet, errorMessage } from "../api";
import type { BookingDetail } from "../../../shared/types";

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiGet<BookingDetail>(`/my/bookings/${id}`)
      .then(setBooking)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [id]);

  if (error) return <div className="container"><div className="error">{error}</div></div>;
  if (!booking) return <div className="container"><p>Loading…</p></div>;

  const reference = "TE-" + String(booking.id).padStart(6, "0");

  return (
    <div className="container">
      <div className="success">Your booking is confirmed on our side. Reference: <strong>{reference}</strong></div>

      <div className="card">
        <h2>{booking.package_name}</h2>
        <p className="muted">
          Departs {booking.start_date} · {booking.duration_days} days · Status: {booking.status}
        </p>

        <h3>Travellers</h3>
        <ol>
          {booking.travellers.map((t) => (
            <li key={t.id}>{t.traveller_name}, age {t.age}</li>
          ))}
        </ol>

        <p className="price">
          Total ₹{Number(booking.total_price).toLocaleString("en-IN")}
        </p>
        <p className="muted">
          Booked on {new Date(booking.booked_at).toLocaleString("en-IN")}
        </p>

        <div className="card" style={{ background: "#fff7ed" }}>
          <strong>What happens next</strong>
          <p className="muted" style={{ marginBottom: 0 }}>
            Your seats are reserved. An agent will contact you to confirm, and online payment is
            coming soon. You can cancel from My bookings.
          </p>
        </div>

        <div className="row">
          <Link to="/my-bookings" className="btn">My bookings</Link>
          <button className="btn accent" onClick={() => window.print()}>Print receipt</button>
        </div>
      </div>
    </div>
  );
}

// END