import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../api";
import { useAuth } from "../auth";
import type {
  CouponCheck,
  CreateBookingCouponRequest,
  CreateBookingResponse,
  DepartureQuote,
  DepartureRow,
  TravellerInput,
} from "../../../shared/types";

interface TravellerForm {
  name: string;
  age: string;
}

function money(value: string): string {
  return "₹" + Number(value).toLocaleString("en-IN");
}

export default function BookingBox({ departures }: { departures: DepartureRow[] }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const available = departures.filter((d) => d.seats_left > 0);

  const [departureId, setDepartureId] = useState<number | null>(available[0]?.id ?? null);
  const [travellers, setTravellers] = useState<TravellerForm[]>([
    { name: user?.name ?? "", age: "30" },
  ]);
  const [quote, setQuote] = useState<DepartureQuote | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [couponCheck, setCouponCheck] = useState<CouponCheck | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const count = travellers.length;
  const chosen = available.find((d) => d.id === departureId);
  const maxTravellers = Math.min(10, chosen ? chosen.seats_left : 1);

  useEffect(() => {
    if (departureId === null) return;
    const params = new URLSearchParams({
      departure_id: String(departureId),
      travellers: String(count),
    });
    apiGet<DepartureQuote>(`/price?${params.toString()}`)
      .then((q) => {
        setQuote(q);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [departureId, count]);

  // Re-check the coupon whenever the departure or number of travellers changes
  useEffect(() => {
    if (appliedCode === null || departureId === null) {
      setCouponCheck(null);
      return;
    }
    const params = new URLSearchParams({
      departure_id: String(departureId),
      travellers: String(count),
      code: appliedCode,
    });
    apiGet<CouponCheck>(`/coupons/check?${params.toString()}`)
      .then((c) => {
        setCouponCheck(c);
        setCouponMsg(c.coupon_id === null ? c.message : "");
      })
      .catch((e: unknown) => setCouponMsg(errorMessage(e)));
  }, [appliedCode, departureId, count]);

  const couponOk = couponCheck !== null && couponCheck.coupon_id !== null;
  const finalTotal = couponOk && couponCheck ? couponCheck.total_price : quote?.total_price;

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (code === "") return;
    setCouponMsg("");
    setAppliedCode(code);
  }

  function removeCoupon() {
    setAppliedCode(null);
    setCouponInput("");
    setCouponMsg("");
  }

  function chooseDeparture(id: number) {
    setDepartureId(id);
    const dep = available.find((d) => d.id === id);
    const max = Math.min(10, dep ? dep.seats_left : 1);
    setTravellers((list) => list.slice(0, max));
  }

  function setCount(n: number) {
    setTravellers((list) => {
      if (n <= list.length) return list.slice(0, n);
      const extra: TravellerForm[] = [];
      for (let i = list.length; i !== n; i++) extra.push({ name: "", age: "30" });
      return [...list, ...extra];
    });
  }

  function update(index: number, field: "name" | "age", value: string) {
    setTravellers((list) => list.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
  }

  async function submit() {
    setError("");
    if (departureId === null || !user) return;

    const people: TravellerInput[] = [];
    for (const t of travellers) {
      const age = Number(t.age);
      if (t.name.trim() === "") {
        setError("Please enter the name of every traveller");
        return;
      }
      if (!Number.isInteger(age) || Math.min(Math.max(age, 0), 120) !== age) {
        setError("Ages must be whole numbers from 0 to 120");
        return;
      }
      people.push({ traveller_name: t.name.trim(), age });
    }

    const body: CreateBookingCouponRequest = {
      customer_id: user.customer_id ?? 0,
      departure_id: departureId,
      agent_id: null,
      travellers: people,
      coupon_code: couponOk ? appliedCode : null,
    };
    setBusy(true);
    try {
      const done = await apiPost<CreateBookingResponse>("/bookings", body);
      navigate(`/booking/${done.booking_id}`);
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="card">
        <h3>Book this trip</h3>
        <p className="muted">Log in or create a free account to book.</p>
        <div className="row">
          <Link to="/login" state={{ from: location.pathname }} className="btn">Log in</Link>
          <Link to="/signup" state={{ from: location.pathname }} className="btn accent">Sign up</Link>
        </div>
      </div>
    );
  }

  if (user.role !== "customer") {
    return (
      <div className="card">
        <h3>Book this trip</h3>
        <p className="muted">Staff accounts create bookings from the staff panel.</p>
        <Link to="/admin" className="btn">Open staff panel</Link>
      </div>
    );
  }

  if (available.length === 0) {
    return (
      <div className="card">
        <h3>Book this trip</h3>
        <p className="muted">No departures with free seats right now. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Book this trip</h3>
      {error && <div className="error">{error}</div>}

      <p className="muted" style={{ marginBottom: 4 }}>Departure</p>
      <select
        style={{ width: "100%", marginBottom: 12 }}
        value={departureId ?? ""}
        onChange={(e) => chooseDeparture(Number(e.target.value))}
      >
        {available.map((d) => (
          <option key={d.id} value={d.id}>
            {d.start_date} · {d.seats_left} seats left
          </option>
        ))}
      </select>

      <p className="muted" style={{ marginBottom: 4 }}>Number of travellers</p>
      <select
        style={{ width: "100%", marginBottom: 12 }}
        value={count}
        onChange={(e) => setCount(Number(e.target.value))}
      >
        {Array.from({ length: maxTravellers }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>

      {travellers.map((t, i) => (
        <div key={i} className="row" style={{ marginBottom: 8 }}>
          <input
            style={{ flex: 1, minWidth: 120 }}
            placeholder={`Traveller ${i + 1} name`}
            value={t.name}
            onChange={(e) => update(i, "name", e.target.value)}
          />
          <input
            style={{ width: 64 }}
            placeholder="Age"
            value={t.age}
            onChange={(e) => update(i, "age", e.target.value)}
          />
        </div>
      ))}

      <p className="muted" style={{ marginBottom: 4 }}>Coupon code</p>
      {couponOk && appliedCode ? (
        <div className="success" style={{ display: "flex", justifyContent: "space-between" }}>
          <span>{appliedCode} applied</span>
          <button type="button" className="btn" onClick={removeCoupon}>Remove</button>
        </div>
      ) : (
        <div className="row" style={{ marginBottom: 6 }}>
          <input
            style={{ flex: 1, minWidth: 120 }}
            placeholder="e.g. WELCOME10"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
          />
          <button type="button" className="btn" onClick={applyCoupon}>Apply</button>
        </div>
      )}
      {couponMsg !== "" && <div className="error">{couponMsg}</div>}

      {quote && (
        <div style={{ background: "#eaf4f5", borderRadius: 10, padding: 12, margin: "12px 0" }}>
          <div className="row" style={{ justifyContent: "space-between", margin: 0 }}>
            <span>{money(quote.price_per_person)} × {count}</span>
            <span>{money(quote.full_price)}</span>
          </div>
          {Number(quote.discount) > 0 && (
            <div className="row" style={{ justifyContent: "space-between", margin: 0, color: "#166534" }}>
              <span>Group discount</span>
              <span>-{money(quote.discount)}</span>
            </div>
          )}
          {couponOk && couponCheck && (
            <div className="row" style={{ justifyContent: "space-between", margin: 0, color: "#166534" }}>
              <span>Coupon {appliedCode}</span>
              <span>-{money(couponCheck.discount)}</span>
            </div>
          )}
          <div className="row" style={{ justifyContent: "space-between", margin: 0, fontWeight: 700 }}>
            <span>Total</span>
            <span>{finalTotal ? money(finalTotal) : ""}</span>
          </div>
        </div>
      )}

      <button
        className="btn accent"
        style={{ width: "100%" }}
        disabled={busy}
        onClick={() => void submit()}
      >
        {busy ? "Booking…" : "Confirm booking"}
      </button>
      <p className="muted" style={{ marginTop: 8 }}>
        Your seats are held right away. You pay on the next step.
      </p>
    </div>
  );
}

// END