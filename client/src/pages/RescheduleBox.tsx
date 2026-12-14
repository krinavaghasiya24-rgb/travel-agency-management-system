import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type {
  BookingListRow,
  RescheduleOption,
  RescheduleResponse,
} from "../../../shared/types";

export default function RescheduleBox(props: {
  booking: BookingListRow;
  onDone: (message: string) => void;
  onClose: () => void;
}) {
  const [options, setOptions] = useState<RescheduleOption[] | null>(null);
  const [chosen, setChosen] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiGet<RescheduleOption[]>(`/bookings/${props.booking.id}/reschedule-options`)
      .then((list) => {
        setOptions(list);
        if (list.length > 0) setChosen(String(list[0].id));
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [props.booking.id]);

  async function move() {
    setError("");
    setBusy(true);
    try {
      const done = await apiPost<RescheduleResponse>(`/bookings/${props.booking.id}/reschedule`, {
        departure_id: Number(chosen),
      });
      props.onDone(
        `Booking #${done.booking_id} moved. New total ₹${Number(done.total_price).toLocaleString("en-IN")}.`,
      );
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>
          Reschedule booking #{props.booking.id} · {props.booking.package_name}
        </h3>
        <button className="btn" onClick={props.onClose}>Close</button>
      </div>
      <p className="muted">
        Currently departs {props.booking.start_date} · {props.booking.num_travellers} traveller(s)
      </p>
      {error && <div className="error">{error}</div>}
      {options && options.length === 0 && (
        <p className="muted">No other upcoming departures have enough free seats.</p>
      )}
      {options && options.length > 0 && (
        <div className="row">
          <select value={chosen} onChange={(e) => setChosen(e.target.value)}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.start_date} · {o.seats_left} seats left · ₹{Number(o.price_per_person).toLocaleString("en-IN")} each
              </option>
            ))}
          </select>
          <button className="btn accent" disabled={busy} onClick={() => void move()}>
            {busy ? "Moving…" : "Move booking"}
          </button>
        </div>
      )}
    </div>
  );
}

// END