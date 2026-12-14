import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet, errorMessage } from "../api";
import type { PackageDetail } from "../../../shared/types";
import { asStrings } from "./ui";
import PackImage from "./PackImage";
import BookingBox from "./BookingBox";
import PackageReviews from "./PackageReviews";

export default function PackageDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState<PackageDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiGet<PackageDetail>(`/packages/${id}`)
      .then(setDetail)
      .catch((e: unknown) => setError(errorMessage(e)));
  }, [id]);

  if (error) return <div className="container"><div className="error">{error}</div></div>;
  if (!detail) return <div className="container"><p>Loading…</p></div>;

  const p = detail.package;
  const activities = asStrings(p.itinerary.activities);
  const inclusions = asStrings(p.itinerary.inclusions);
  const route = detail.destinations.map((d) => d.city).join(" · ");

  return (
    <div className="container">
      <PackImage
        id={p.id}
        name={p.name}
        activities={activities}
        height={340}
        radius={26}
        className="banner"
      >
        <div className="banner-text">
          <h1>{p.name}</h1>
          <p>{p.duration_days} days{route ? ` · ${route}` : ""}</p>
        </div>
      </PackImage>

      <div className="detail-layout">
        <div>
          <div className="card">
            <h3>Highlights</h3>
            <div className="chips">
              {activities.map((a) => <span key={a} className="chip">{a}</span>)}
            </div>
            <h3>Included</h3>
            <div className="chips">
              {inclusions.map((i) => <span key={i} className="chip">✓ {i}</span>)}
            </div>
          </div>

          <div className="card">
            <h3>Your route</h3>
            <ul className="timeline">
              {detail.destinations.map((d) => (
                <li key={d.id}><strong>Day {d.day_number}</strong> · {d.city}, {d.country}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>Upcoming departures</h3>
            {detail.departures.length === 0 && (
              <p className="muted">No upcoming departures yet.</p>
            )}
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Start date</th><th>Price per person</th><th>Seats left</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.departures.map((d) => (
                    <tr key={d.id}>
                      <td>{d.start_date}</td>
                      <td>₹{Number(d.price_per_person).toLocaleString("en-IN")}</td>
                      <td>{d.seats_left}</td>
                      <td>
                        <span className={`badge ${d.availability.split(" ")[0]}`}>
                          {d.availability}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <PackageReviews packageId={p.id} />
        </div>

        <div>
          <div className="card">
            <p className="price">
              ₹{Number(p.base_price).toLocaleString("en-IN")} <small>per person</small>
            </p>
            <p className="muted">
              Group discounts apply automatically: 5% for 4+ travellers, 10% for 6+.
            </p>
          </div>
          <BookingBox departures={detail.departures} />
        </div>
      </div>
    </div>
  );
}

// END