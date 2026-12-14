import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import RescheduleBox from "./RescheduleBox";
import type {
  BookingListRow,
  PackageCardRow,
  Paginated,
  PayRequest,
} from "../../../shared/types";

const STATUSES = ["", "pending", "confirmed", "cancelled", "completed"];

type Action = "cancel" | "confirm" | "complete";

const DONE: Record<Action, string> = {
  cancel: "cancelled",
  confirm: "confirmed",
  complete: "marked completed",
};

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [destination, setDestination] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("booked_at");
  const [dir, setDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [cities, setCities] = useState<string[]>([]);
  const [data, setData] = useState<Paginated<BookingListRow> | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [moving, setMoving] = useState<BookingListRow | null>(null);

  useEffect(() => {
    apiGet<PackageCardRow[]>("/packages")
      .then((list) => setCities(Array.from(new Set(list.flatMap((p) => p.destinations))).sort()))
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ sort, dir, page: String(page) });
    if (status) params.set("status", status);
    if (destination) params.set("destination", destination);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (search.trim()) params.set("search", search.trim());
    apiGet<Paginated<BookingListRow>>(`/bookings?${params.toString()}`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [status, destination, from, to, search, sort, dir, page, reload]);

  function changed(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }

  async function act(id: number, action: Action) {
    setError("");
    setMessage("");
    try {
      await apiPost(`/bookings/${id}/${action}`);
      setMessage(`Booking #${id} ${DONE[action]}.`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function cash(id: number) {
    if (!window.confirm("Record the full remaining balance as received in cash?")) return;
    setError("");
    setMessage("");
    const body: PayRequest = { method: "cash" };
    try {
      await apiPost(`/bookings/${id}/pay`, body);
      setMessage(`Cash payment recorded for booking #${id}.`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <div>
      <h2>Bookings</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      {moving && (
        <RescheduleBox
          key={moving.id}
          booking={moving}
          onClose={() => setMoving(null)}
          onDone={(text) => {
            setMoving(null);
            setMessage(text);
            setReload((n) => n + 1);
          }}
        />
      )}

      <div className="card">
        <div className="row">
          <select value={status} onChange={(e) => changed(setStatus, e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === "" ? "All statuses" : s}</option>
            ))}
          </select>
          <select value={destination} onChange={(e) => changed(setDestination, e.target.value)}>
            <option value="">All destinations</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <label className="muted">
            Departs from <input type="date" value={from} onChange={(e) => changed(setFrom, e.target.value)} />
          </label>
          <label className="muted">
            to <input type="date" value={to} onChange={(e) => changed(setTo, e.target.value)} />
          </label>
        </div>
        <div className="row">
          <input
            placeholder="Search customer name"
            value={search}
            onChange={(e) => changed(setSearch, e.target.value)}
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="booked_at">Sort: booked date</option>
            <option value="total_price">Sort: total price</option>
            <option value="customer_name">Sort: customer</option>
          </select>
          <select value={dir} onChange={(e) => setDir(e.target.value)}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        {data && (
          <>
            <p className="muted">{data.total} bookings</p>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Id</th><th>Customer</th><th>Package</th><th>Agent</th>
                    <th>Departure</th><th>Travellers</th><th>Status</th><th>Total</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((b) => {
                    const open = b.status === "pending" || b.status === "confirmed";
                    return (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>{b.customer_name}</td>
                        <td>{b.package_name}</td>
                        <td>{b.agent_name ?? "—"}</td>
                        <td>{b.start_date}</td>
                        <td>{b.num_travellers}</td>
                        <td>{b.status}</td>
                        <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                        <td>
                          {b.status === "pending" && (
                            <button className="btn" onClick={() => void act(b.id, "confirm")}>Confirm</button>
                          )}{" "}
                          {b.status === "confirmed" && (
                            <button className="btn" onClick={() => void act(b.id, "complete")}>Complete</button>
                          )}{" "}
                          {open && (
                            <button className="btn" onClick={() => setMoving(b)}>Reschedule</button>
                          )}{" "}
                          {open && (
                            <button className="btn" onClick={() => void cash(b.id)}>Cash</button>
                          )}{" "}
                          {open && (
                            <button className="btn bad" onClick={() => void act(b.id, "cancel")}>Cancel</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button className="btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// END