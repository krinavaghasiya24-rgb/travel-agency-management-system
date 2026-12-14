import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import { useAuth } from "../auth";
import CustomerForm from "./CustomerForm";
import type { CustomerRow, MyBookingRow, Paginated } from "../../../shared/types";

export default function Customers() {
  const { user } = useAuth();
  const canEdit = user !== null && (user.role === "admin" || user.role === "manager");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<CustomerRow> | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);
  const [historyFor, setHistoryFor] = useState<CustomerRow | null>(null);
  const [history, setHistory] = useState<MyBookingRow[]>([]);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page) });
    if (search.trim()) params.set("search", search.trim());
    apiGet<Paginated<CustomerRow>>(`/customers?${params.toString()}`)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [search, page, reload]);

  useEffect(() => {
    if (!historyFor) return;
    apiGet<MyBookingRow[]>(`/customers/${historyFor.id}/bookings`)
      .then(setHistory)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [historyFor]);

  async function remove(c: CustomerRow) {
    if (!window.confirm(`Delete customer "${c.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost<{ id: number }>(`/customers/${c.id}/delete`);
      setMessage(`${c.name} was deleted.`);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>Customers</h2>
        {canEdit && (
          <button className="btn accent" onClick={() => { setEditing(null); setFormOpen(true); }}>
            + Add customer
          </button>
        )}
      </div>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      {formOpen && (
        <CustomerForm
          key={editing ? editing.id : "new"}
          initial={editing}
          onCancel={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            setMessage("Customer saved.");
            setReload((n) => n + 1);
          }}
        />
      )}

      {historyFor && (
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>Booking history for {historyFor.name}</h3>
            <button className="btn" onClick={() => setHistoryFor(null)}>Close</button>
          </div>
          {history.length === 0 && <p className="muted">No bookings yet.</p>}
          {history.length > 0 && (
            <div className="scroll">
              <table>
                <thead>
                  <tr><th>Id</th><th>Package</th><th>Departure</th><th>Travellers</th><th>Status</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {history.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.package_name}</td>
                      <td>{b.start_date}</td>
                      <td>{b.num_travellers}</td>
                      <td>{b.status}</td>
                      <td>₹{Number(b.total_price).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="row">
          <input
            placeholder="Search name or email"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
          <span className="muted">{data ? data.total : 0} customers</span>
        </div>
        {data && (
          <>
            <div className="scroll">
              <table>
                <thead>
                  <tr><th>Id</th><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Bookings</th><th></th></tr>
                </thead>
                <tbody>
                  {data.rows.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone ?? "—"}</td>
                      <td>{c.city ?? "—"}</td>
                      <td>{c.bookings}</td>
                      <td>
                        <button className="btn" onClick={() => setHistoryFor(c)}>History</button>{" "}
                        {canEdit && (
                          <button className="btn" onClick={() => { setEditing(c); setFormOpen(true); }}>
                            Edit
                          </button>
                        )}{" "}
                        {canEdit && (
                          <button className="btn bad" onClick={() => void remove(c)}>Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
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