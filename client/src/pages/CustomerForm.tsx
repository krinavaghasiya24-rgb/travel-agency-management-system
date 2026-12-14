import { useState } from "react";
import type { FormEvent } from "react";
import { apiPost, errorMessage } from "../api";
import type { CustomerInput, CustomerRow } from "../../../shared/types";

export default function CustomerForm(props: {
  initial: CustomerRow | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const start = props.initial;
  const [name, setName] = useState(start?.name ?? "");
  const [email, setEmail] = useState(start?.email ?? "");
  const [phone, setPhone] = useState(start?.phone ?? "");
  const [city, setCity] = useState(start?.city ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const body: CustomerInput = { name, email, phone, city };
    try {
      const path = start ? `/customers/${start.id}` : "/customers";
      await apiPost<{ id: number }>(path, body);
      props.onSaved();
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={(e) => void submit(e)}>
      <h3>{start ? `Edit customer #${start.id}` : "Add a customer"}</h3>
      {error && <div className="error">{error}</div>}
      <div className="row">
        <input style={{ flex: 1, minWidth: 180 }} placeholder="Full name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input style={{ flex: 1, minWidth: 220 }} type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="row">
        <input style={{ flex: 1, minWidth: 160 }} placeholder="Phone" value={phone}
          onChange={(e) => setPhone(e.target.value)} />
        <input style={{ flex: 1, minWidth: 160 }} placeholder="City" value={city}
          onChange={(e) => setCity(e.target.value)} />
      </div>
      <div className="row">
        <button className="btn accent" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
        <button className="btn" type="button" onClick={props.onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// END