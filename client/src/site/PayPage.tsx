import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../api";
import type {
  BookingReceipt,
  PayRequest,
  PayResponse,
  PaymentMethod,
} from "../../../shared/types";

const METHODS: { id: PaymentMethod; title: string; text: string; icon: string }[] = [
  { id: "upi", title: "UPI", text: "Pay with any UPI app", icon: "📱" },
  { id: "card", title: "Card", text: "Credit or debit card", icon: "💳" },
  { id: "netbanking", title: "Net banking", text: "Pay from your bank account", icon: "🏦" },
];

function money(v: string): string {
  return "₹" + Number(v).toLocaleString("en-IN");
}

export default function PayPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<BookingReceipt | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiGet<BookingReceipt>(`/my/bookings/${id}`)
      .then(setBooking)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [id]);

  async function pay() {
    if (!booking) return;
    setError("");
    setBusy(true);
    const body: PayRequest = { method };
    try {
      await apiPost<PayResponse>(`/bookings/${booking.id}/pay`, body);
      navigate(`/booking/${booking.id}`);
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!booking) {
    return (
      <div className="container">
        {error ? <div className="error">{error}</div> : <p>Loading…</p>}
      </div>
    );
  }

  const payable =
    (booking.status === "pending" || booking.status === "confirmed") &&
    Number(booking.balance_due) > 0;

  return (
    <div className="container">
      <h2>Payment</h2>
      {error && <div className="error">{error}</div>}

      <div className="detail-layout">
        <div className="card">
          <h3>Choose how to pay</h3>
          {!payable && (
            <p className="muted">
              Nothing to pay on this booking. <Link to={`/booking/${booking.id}`}>View receipt</Link>
            </p>
          )}
          {payable && (
            <>
              <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                {METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    style={{
                      textAlign: "left",
                      padding: 14,
                      borderRadius: 14,
                      cursor: "pointer",
                      font: "inherit",
                      border: method === m.id ? "2px solid var(--primary-dark)" : "2px solid var(--line)",
                      background: method === m.id ? "var(--mint)" : "#fff",
                    }}
                  >
                    <span style={{ fontSize: 24, marginRight: 10 }}>{m.icon}</span>
                    <strong>{m.title}</strong>
                    <span className="muted"> · {m.text}</span>
                  </button>
                ))}
              </div>
              <div className="success" style={{ background: "var(--butter)", color: "#7a5b00" }}>
                Demo payment: no real money moves, and no card details are asked for or stored.
              </div>
              <button
                className="btn accent"
                style={{ width: "100%", padding: 12 }}
                disabled={busy}
                onClick={() => void pay()}
              >
                {busy ? "Processing…" : `Pay ${money(booking.balance_due)}`}
              </button>
            </>
          )}
        </div>

        <div className="card">
          <h3>{booking.package_name}</h3>
          <p className="muted">
            Departs {booking.start_date} · {booking.num_travellers} traveller
            {booking.num_travellers > 1 ? "s" : ""}
          </p>
          <div className="row" style={{ justifyContent: "space-between", margin: 0 }}>
            <span>Total</span>
            <span>{money(booking.total_price)}</span>
          </div>
          <div className="row" style={{ justifyContent: "space-between", margin: 0 }}>
            <span>Already paid</span>
            <span>{money(booking.amount_paid)}</span>
          </div>
          <div className="row" style={{ justifyContent: "space-between", margin: 0, fontWeight: 700 }}>
            <span>To pay now</span>
            <span>{money(booking.balance_due)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// END