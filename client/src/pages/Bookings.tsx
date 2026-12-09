import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type { BookingListRow, Paginated } from "../../../shared/types";

const STATUSES = ["", "pending", "confirmed", "cancelled", "completed"];

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("booked_at");
  const [dir, setDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<BookingListRow> | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams({ sort, dir, page: String(page) });
    if (status) params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    apiGet<Paginated<BookingListRow>>(`/bookings?${params.toString()}`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [status, search, sort, dir, page, reload]);

  async function act(id: number, action: "cancel" | "confirm") {
    try {
      await apiPost(`/bookings/${id}/${action}`);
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
      <div className="card">
        <div className="row">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === "" ? "All statuses" : s}</option>
            ))}
          </select>
          <input
            placeholder="Search customer name"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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
                  {data.rows.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.customer_name}</td>
                      <td>{b.package_name}</td>
                      <td>{b.agent_name ?? "—"}</td>
                      <td>{b.start_date}</td>
                      <td>{b.num_travellers}</td>
                      <td>{b.status}</td>
                      <td>₹{b.total_price}</td>
                      <td>
                        {b.status === "pending" && (
                          <button className="btn" onClick={() => void act(b.id, "confirm")}>Confirm</button>
                        )}{" "}
                        {(b.status === "pending" || b.status === "confirmed") && (
                          <button className="btn bad" onClick={() => void act(b.id, "cancel")}>Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button className="btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}