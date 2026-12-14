import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type { DepartureInput, ManagedDeparture, ManagedPackage } from "../../../shared/types";

export default function DepartureManager(props: { pkg: ManagedPackage; onClose: () => void }) {
  const [rows, setRows] = useState<ManagedDeparture[]>([]);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [capacity, setCapacity] = useState("30");
  const [price, setPrice] = useState(String(Number(props.pkg.base_price)));

  useEffect(() => {
    apiGet<ManagedDeparture[]>(`/manage/packages/${props.pkg.id}/departures`)
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [props.pkg.id, reload]);

  function startEdit(d: ManagedDeparture) {
    setEditing(d.id);
    setDate(d.start_date);
    setCapacity(String(d.capacity));
    setPrice(String(Number(d.price_per_person)));
  }

  function reset() {
    setEditing(null);
    setDate("");
    setCapacity("30");
    setPrice(String(Number(props.pkg.base_price)));
  }

  async function save() {
    setError("");
    const body: DepartureInput = {
      package_id: props.pkg.id,
      start_date: date,
      capacity: Number(capacity),
      price_per_person: Number(price),
    };
    try {
      const path = editing === null ? "/manage/departures" : `/manage/departures/${editing}`;
      await apiPost<{ id: number }>(path, body);
      reset();
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this departure?")) return;
    setError("");
    try {
      await apiPost<{ id: number }>(`/manage/departures/${id}/delete`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>Departures for {props.pkg.name}</h3>
        <button className="btn" onClick={props.onClose}>Close</button>
      </div>
      {error && <div className="error">{error}</div>}

      <div className="row">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input style={{ width: 110 }} placeholder="Seats" value={capacity}
          onChange={(e) => setCapacity(e.target.value)} />
        <input style={{ width: 150 }} placeholder="Price ₹" value={price}
          onChange={(e) => setPrice(e.target.value)} />
        <button className="btn accent" onClick={() => void save()}>
          {editing === null ? "Add departure" : "Save departure"}
        </button>
        {editing !== null && <button className="btn" onClick={reset}>Cancel edit</button>}
      </div>

      <div className="scroll">
        <table>
          <thead>
            <tr><th>Id</th><th>Start date</th><th>Seats</th><th>Booked</th><th>Price</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.start_date}</td>
                <td>{d.capacity}</td>
                <td>{d.seats_booked}</td>
                <td>₹{Number(d.price_per_person).toLocaleString("en-IN")}</td>
                <td>
                  <button className="btn" onClick={() => startEdit(d)}>Edit</button>{" "}
                  <button className="btn bad" onClick={() => void remove(d.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="muted">No departures yet.</p>}
    </div>
  );
}

// END