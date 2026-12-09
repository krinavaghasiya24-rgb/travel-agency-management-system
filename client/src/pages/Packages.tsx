import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type {
  PackageSummary,
  PackageDetail,
  CreateBookingRequest,
  CreateBookingResponse,
} from "../../../shared/types";

export default function Packages() {
  const [packages, setPackages] = useState<PackageSummary[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState<PackageDetail | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [customerId, setCustomerId] = useState("1");
  const [travellerName, setTravellerName] = useState("");
  const [age, setAge] = useState("30");

  useEffect(() => {
    apiGet<PackageSummary[]>("/packages")
      .then(setPackages)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  async function open(id: number) {
    setSelected(id);
    setMessage("");
    setError("");
    try {
      setDetail(await apiGet<PackageDetail>(`/packages/${id}`));
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function book(departureId: number) {
    setMessage("");
    setError("");
    const body: CreateBookingRequest = {
      customer_id: Number(customerId),
      departure_id: departureId,
      agent_id: null,
      travellers: [{ traveller_name: travellerName, age: Number(age) }],
    };
    try {
      const r = await apiPost<CreateBookingResponse>("/bookings", body);
      setMessage(`Booked! Booking #${r.booking_id}, total ₹${r.total_price}, seats left: ${r.seats_left}`);
      if (selected !== null) setDetail(await apiGet<PackageDetail>(`/packages/${selected}`));
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div>
      <h2>Tour packages</h2>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {packages.map((p) => (
          <div
            key={p.id}
            className={`card pkg ${selected === p.id ? "sel" : ""}`}
            onClick={() => void open(p.id)}
          >
            <h3>{p.name}</h3>
            <p className="muted">{p.duration_days} days</p>
            <p className="price">from ₹{p.base_price}</p>
          </div>
        ))}
      </div>

      {detail && (
        <div className="card">
          <h2>{detail.package.name}</h2>
          <p className="muted">
            {detail.package.duration_days} days · from ₹{detail.package.base_price}
          </p>

          <h3>Destinations (in visit order)</h3>
          <ol>
            {detail.destinations.map((d) => (
              <li key={d.id}>
                Day {d.day_number}: {d.city}, {d.country}
              </li>
            ))}
          </ol>

          <h3>Upcoming departures</h3>
          {message && <div className="success">{message}</div>}
          <div className="row">
            <input
              placeholder="Customer id"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              style={{ width: 110 }}
            />
            <input
              placeholder="Traveller name"
              value={travellerName}
              onChange={(e) => setTravellerName(e.target.value)}
            />
            <input
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              style={{ width: 70 }}
            />
          </div>
          {detail.departures.length === 0 && <p className="muted">No upcoming departures.</p>}
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Start date</th>
                  <th>Price per person</th>
                  <th>Seats left</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {detail.departures.map((d) => (
                  <tr key={d.id}>
                    <td>{d.start_date}</td>
                    <td>₹{d.price_per_person}</td>
                    <td>{d.seats_left}</td>
                    <td>
                      <span className={`badge ${d.availability.split(" ")[0]}`}>{d.availability}</span>
                    </td>
                    <td>
                      <button
                        className="btn accent"
                        disabled={d.seats_left === 0 || travellerName.trim() === ""}
                        onClick={() => void book(d.id)}
                      >
                        Book 1 seat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}