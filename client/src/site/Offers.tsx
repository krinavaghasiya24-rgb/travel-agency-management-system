import { useEffect, useState } from "react";
import { apiGet } from "../api";
import type { OfferRow } from "../../../shared/types";

const TINTS = ["var(--butter)", "var(--pink)", "var(--sky)", "var(--mint)"];

function discountText(o: OfferRow): string {
  return o.kind === "percent"
    ? `${Number(o.value)}% off`
    : `₹${Number(o.value).toLocaleString("en-IN")} off`;
}

export default function Offers() {
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    apiGet<OfferRow[]>("/offers")
      .then(setOffers)
      .catch(() => setOffers([]));
  }, []);

  function copy(code: string) {
    navigator.clipboard
      .writeText(code)
      .then(() => setCopied(code))
      .catch(() => setCopied(""));
  }

  if (offers.length === 0) return null;

  return (
    <section className="section">
      <h2 className="section-title">Offers for you</h2>
      <p className="section-sub">Use these codes when you book</p>
      <div className="why-grid">
        {offers.map((o, i) => (
          <div
            key={o.code}
            className="why"
            style={{ background: TINTS[i % TINTS.length], textAlign: "left" }}
          >
            <div style={{ fontSize: 28, fontWeight: 700 }}>{discountText(o)}</div>
            <p style={{ margin: "6px 0" }}>{o.description}</p>
            {Number(o.min_amount) > 0 && (
              <p className="muted" style={{ color: "#5d6980" }}>
                On bookings of ₹{Number(o.min_amount).toLocaleString("en-IN")}+
              </p>
            )}
            {o.expires_on && (
              <p className="muted" style={{ color: "#5d6980" }}>Valid until {o.expires_on}</p>
            )}
            <button className="btn" onClick={() => copy(o.code)}>
              {copied === o.code ? "Copied!" : `Copy code ${o.code}`}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

// END