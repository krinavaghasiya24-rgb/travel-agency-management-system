import { useEffect, useState } from "react";
import { apiGet, errorMessage } from "../api";
import Stars from "./Stars";
import type { PackageReviews as PackageReviewsData } from "../../../shared/types";

export default function PackageReviews({ packageId }: { packageId: number }) {
  const [data, setData] = useState<PackageReviewsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<PackageReviewsData>(`/packages/${packageId}/reviews`)
      .then(setData)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [packageId]);

  if (error) return <div className="error">{error}</div>;
  if (!data) return null;

  const s = data.summary;
  const bars: [number, number][] = [
    [5, s.five],
    [4, s.four],
    [3, s.three],
    [2, s.two],
    [1, s.one],
  ];

  return (
    <div className="card">
      <h3>Traveller reviews</h3>
      {s.reviews === 0 && (
        <p className="muted">No reviews yet. Travellers can review a trip once it is completed.</p>
      )}
      {s.reviews > 0 && (
        <>
          <div className="row" style={{ alignItems: "flex-start", gap: 28 }}>
            <div>
              <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1 }}>{s.avg_rating}</div>
              <Stars value={Number(s.avg_rating)} />
              <div className="muted">{s.reviews} review{s.reviews === 1 ? "" : "s"}</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              {bars.map(([stars, count]) => (
                <div key={stars} className="row" style={{ margin: "2px 0", flexWrap: "nowrap" }}>
                  <span className="muted" style={{ width: 24 }}>{stars}★</span>
                  <div style={{ flex: 1, background: "var(--lavender)", borderRadius: 8, height: 8 }}>
                    <div
                      style={{
                        width: `${Math.round((100 * count) / s.reviews)}%`,
                        background: "#f0b429",
                        borderRadius: 8,
                        height: 8,
                      }}
                    />
                  </div>
                  <span className="muted" style={{ width: 28, textAlign: "right" }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            {data.rows.map((r) => (
              <div key={r.id} style={{ borderTop: "1px solid var(--line)", padding: "12px 0" }}>
                <Stars value={r.rating} /> <strong>{r.reviewer}</strong>{" "}
                <span className="muted">· {new Date(r.created_at).toLocaleDateString("en-IN")}</span>
                {r.comment && <p style={{ margin: "6px 0 0" }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// END