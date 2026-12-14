import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type { EnquiryRow, EnquiryStatus } from "../../../shared/types";

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
};

export default function Enquiries() {
  const [rows, setRows] = useState<EnquiryRow[] | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const path = filter === "" ? "/enquiries" : `/enquiries?status=${filter}`;
    apiGet<EnquiryRow[]>(path)
      .then((r) => {
        setRows(r);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [filter, reload]);

  async function setStatus(id: number, status: string) {
    try {
      await apiPost(`/enquiries/${id}/status`, { status });
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  return (
    <div>
      <h2>Enquiries</h2>
      {error && <div className="error">{error}</div>}
      <div className="card">
        <div className="row">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <span className="muted">{rows ? rows.length : 0} enquiries</span>
        </div>
        {rows && rows.length === 0 && <p className="muted">No enquiries yet.</p>}
        {rows && rows.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>When</th><th>Type</th><th>From</th><th>Message</th><th>Details</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.created_at).toLocaleString("en-IN")}</td>
                    <td>{r.kind}</td>
                    <td>
                      {r.name}<br />
                      <span className="muted">{r.email}{r.phone ? ` · ${r.phone}` : ""}</span>
                    </td>
                    <td style={{ whiteSpace: "normal", minWidth: 220 }}>{r.message}</td>
                    <td style={{ whiteSpace: "normal" }}>
                      {Object.entries(r.details).map(([k, v]) => (
                        <div key={k} className="muted">{k.replace(/_/g, " ")}: {v}</div>
                      ))}
                    </td>
                    <td>
                      <select value={r.status} onChange={(e) => void setStatus(r.id, e.target.value)}>
                        {(Object.keys(STATUS_LABEL) as EnquiryStatus[]).map((s) => (
                          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                        ))}
                      </select>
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