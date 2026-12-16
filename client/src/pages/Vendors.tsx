import { useEffect, useState } from "react";
import { apiGet, apiPost, errorMessage } from "../api";
import type {
  VendorBlockInput,
  VendorBlockRow,
  VendorInput,
  VendorKind,
  VendorRow,
} from "../../../shared/types";

const KINDS: { id: VendorKind; label: string; unit: string }[] = [
  { id: "hotel", label: "Hotel", unit: "per night" },
  { id: "transport", label: "Transport", unit: "per day" },
  { id: "guide", label: "Guide", unit: "per day" },
];

function toKind(v: string): VendorKind {
  if (v === "transport") return "transport";
  if (v === "guide") return "guide";
  return "hotel";
}

function unitFor(kind: VendorKind): string {
  return KINDS.find((k) => k.id === kind)?.unit ?? "";
}

export default function Vendors() {
  const [kindFilter, setKindFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [rows, setRows] = useState<VendorRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  const [kind, setKind] = useState<VendorKind>("hotel");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [rate, setRate] = useState("");

  const [openId, setOpenId] = useState<number | null>(null);
  const [blocks, setBlocks] = useState<VendorBlockRow[]>([]);
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockNote, setBlockNote] = useState("");
  const [blockReload, setBlockReload] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams();
    if (kindFilter) params.set("kind", kindFilter);
    if (cityFilter.trim()) params.set("city", cityFilter.trim());
    if (from && to) {
      params.set("from", from);
      params.set("to", to);
    }
    apiGet<VendorRow[]>(`/vendors?${params.toString()}`)
      .then((list) => {
        setRows(list);
        setError("");
      })
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [kindFilter, cityFilter, from, to, reload]);

  useEffect(() => {
    if (openId === null) return;
    apiGet<VendorBlockRow[]>(`/vendors/${openId}/blocks`)
      .then(setBlocks)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [openId, blockReload]);

  async function addVendor() {
    setError("");
    setMessage("");
    const body: VendorInput = { kind, name, city, phone, email, rate: Number(rate) };
    try {
      await apiPost<{ id: number }>("/vendors", body);
      setMessage(`${name} was added.`);
      setName("");
      setCity("");
      setPhone("");
      setEmail("");
      setRate("");
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function toggle(v: VendorRow) {
    setError("");
    try {
      await apiPost(`/vendors/${v.id}/active`, { active: !v.active });
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function remove(v: VendorRow) {
    if (!window.confirm(`Delete ${v.name}?`)) return;
    setError("");
    setMessage("");
    try {
      await apiPost(`/vendors/${v.id}/delete`);
      setMessage(`${v.name} was deleted.`);
      if (openId === v.id) setOpenId(null);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function addBlock() {
    if (openId === null) return;
    setError("");
    const body: VendorBlockInput = { start_date: blockStart, end_date: blockEnd, note: blockNote };
    try {
      await apiPost(`/vendors/${openId}/blocks`, body);
      setBlockStart("");
      setBlockEnd("");
      setBlockNote("");
      setBlockReload((n) => n + 1);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  async function removeBlock(id: number) {
    setError("");
    try {
      await apiPost(`/vendor-blocks/${id}/delete`);
      setBlockReload((n) => n + 1);
      setReload((n) => n + 1);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  }

  const open = rows.find((v) => v.id === openId);

  return (
    <div>
      <h2>Hotels, transport and guides</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="card">
        <h3>Add a vendor</h3>
        <div className="row">
          <select value={kind} onChange={(e) => setKind(toKind(e.target.value))}>
            {KINDS.map((k) => (
              <option key={k.id} value={k.id}>{k.label}</option>
            ))}
          </select>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input style={{ width: 130 }} placeholder="Rate ₹" value={rate}
            onChange={(e) => setRate(e.target.value)} />
          <button className="btn accent" onClick={() => void addVendor()}>Add</button>
        </div>
      </div>

      <div className="card">
        <div className="row">
          <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
            <option value="">All types</option>
            {KINDS.map((k) => (
              <option key={k.id} value={k.id}>{k.label}</option>
            ))}
          </select>
          <input placeholder="Filter by city" value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)} />
          <label className="muted">
            Free from <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="muted">
            to <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <p className="muted">Pick both dates to see which vendors are free or busy in that period.</p>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Type</th><th>Name</th><th>City</th><th>Rate</th><th>Contact</th>
                <th>Availability</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id}>
                  <td>{v.kind}</td>
                  <td>{v.name}</td>
                  <td>{v.city}</td>
                  <td>₹{Number(v.rate).toLocaleString("en-IN")} {unitFor(v.kind)}</td>
                  <td>{v.phone ?? "—"}<br /><span className="muted">{v.email ?? ""}</span></td>
                  <td>
                    {v.available === null ? (
                      <span className="muted">{v.upcoming_blocks} blocked period(s)</span>
                    ) : (
                      <span className={`badge ${v.available ? "Open" : "Full"}`}>
                        {v.available ? "Free" : "Busy"}
                      </span>
                    )}
                  </td>
                  <td>{v.active ? "Active" : "Inactive"}</td>
                  <td>
                    <button className="btn" onClick={() => setOpenId(openId === v.id ? null : v.id)}>
                      Blocked dates
                    </button>{" "}
                    <button className="btn" onClick={() => void toggle(v)}>
                      {v.active ? "Deactivate" : "Activate"}
                    </button>{" "}
                    <button className="btn bad" onClick={() => void remove(v)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="muted">No vendors match.</p>}
      </div>

      {open && (
        <div className="card">
          <h3>Blocked dates for {open.name}</h3>
          <p className="muted">The vendor cannot be used during these periods.</p>
          <div className="row">
            <input type="date" value={blockStart} onChange={(e) => setBlockStart(e.target.value)} />
            <input type="date" value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)} />
            <input placeholder="Note (optional)" value={blockNote}
              onChange={(e) => setBlockNote(e.target.value)} />
            <button className="btn accent" onClick={() => void addBlock()}>Block these dates</button>
          </div>
          {blocks.length === 0 && <p className="muted">No blocked periods.</p>}
          {blocks.map((b) => (
            <div key={b.id} className="row" style={{ marginBottom: 6 }}>
              <span>{b.start_date} to {b.end_date}</span>
              <span className="muted">{b.note}</span>
              <button className="btn bad" onClick={() => void removeBlock(b.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// END