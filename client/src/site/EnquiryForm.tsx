import { useState } from "react";
import type { FormEvent } from "react";
import { apiPost, errorMessage } from "../api";
import type { CreateEnquiryRequest, EnquiryKind } from "../../../shared/types";

const KINDS: { id: EnquiryKind; label: string }[] = [
  { id: "general", label: "General question" },
  { id: "package", label: "Tour package" },
  { id: "flight", label: "Flight" },
  { id: "hotel", label: "Hotel" },
  { id: "cab", label: "Cab" },
  { id: "visa", label: "Visa" },
];

interface Field {
  key: string;
  label: string;
  type?: string;
}

const EXTRA: Record<EnquiryKind, Field[]> = {
  general: [],
  package: [
    { key: "package", label: "Package or destination" },
    { key: "travellers", label: "Travellers" },
  ],
  flight: [
    { key: "from", label: "From" },
    { key: "to", label: "To" },
    { key: "date", label: "Travel date", type: "date" },
    { key: "passengers", label: "Passengers" },
  ],
  hotel: [
    { key: "city", label: "City" },
    { key: "check_in", label: "Check-in", type: "date" },
    { key: "check_out", label: "Check-out", type: "date" },
    { key: "guests", label: "Guests" },
  ],
  cab: [
    { key: "pickup", label: "Pickup" },
    { key: "drop", label: "Drop" },
    { key: "date", label: "Date", type: "date" },
  ],
  visa: [
    { key: "country", label: "Country" },
    { key: "travellers", label: "Travellers" },
  ],
};

export default function EnquiryForm({ initialKind }: { initialKind: EnquiryKind }) {
  const [kind, setKind] = useState<EnquiryKind>(initialKind);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  function chooseKind(next: EnquiryKind) {
    setKind(next);
    setDetails({});
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const body: CreateEnquiryRequest = { kind, name, email, phone, message, details };
    try {
      await apiPost<{ id: number }>("/enquiries", body);
      setDone(true);
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="success">
        Thank you! We have your enquiry and an agent will contact you soon.
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)}>
      {error && <div className="error">{error}</div>}

      <p className="muted" style={{ marginBottom: 6 }}>What do you need help with?</p>
      <div className="chips" style={{ marginBottom: 16 }}>
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            className={kind === k.id ? "btn" : "btn accent"}
            style={kind === k.id ? undefined : { opacity: 0.55 }}
            onClick={() => chooseKind(k.id)}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="row">
        <input style={{ flex: 1, minWidth: 200 }} placeholder="Your name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input style={{ flex: 1, minWidth: 200 }} type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <input style={{ flex: 1, minWidth: 160 }} placeholder="Phone (optional)" value={phone}
          onChange={(e) => setPhone(e.target.value)} />
      </div>

      {EXTRA[kind].length > 0 && (
        <div className="row">
          {EXTRA[kind].map((f) => (
            <label key={f.key} className="muted" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {f.label}
              <input
                type={f.type ?? "text"}
                value={details[f.key] ?? ""}
                onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
              />
            </label>
          ))}
        </div>
      )}

      <p>
        <textarea
          style={{ width: "100%", minHeight: 110, padding: 10, border: "1px solid #cbd5e1", borderRadius: 8, font: "inherit" }}
          placeholder="Tell us what you need"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </p>
      <button className="btn accent" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

// END