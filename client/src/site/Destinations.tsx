import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, errorMessage } from "../api";
import PackImage from "./PackImage";
import type { DestinationCard } from "../../../shared/types";

export default function Destinations() {
  const [rows, setRows] = useState<DestinationCard[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<DestinationCard[]>("/destinations")
      .then(setRows)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, []);

  const regions = Array.from(new Set(rows.map((d) => d.region)));

  return (
    <div className="container">
      <h2>Destinations</h2>
      <p className="muted">Pick a place to see every holiday that visits it.</p>
      {error && <div className="error">{error}</div>}

      {regions.map((region) => (
        <section key={region} style={{ marginBottom: 30 }}>
          <h3>{region}</h3>
          <div className="dest-grid">
            {rows
              .filter((d) => d.region === region)
              .map((d) => (
                <Link key={d.id} to={`/destinations/${d.id}`} className="dest">
                  <PackImage
                    id={d.id}
                    name={`${d.city} ${d.country}`}
                    activities={null}
                    height={220}
                    radius={20}
                  >
                    <span className="dest-name">{d.city}</span>
                    <span className="pill" style={{ top: 12, bottom: "auto" }}>
                      {d.packages} package{d.packages === 1 ? "" : "s"}
                    </span>
                  </PackImage>
                  <p className="muted" style={{ margin: "8px 4px 0" }}>
                    {d.country}
                    {d.from_price ? ` · from ₹${Number(d.from_price).toLocaleString("en-IN")}` : ""}
                  </p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// END