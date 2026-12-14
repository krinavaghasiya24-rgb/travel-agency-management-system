import { Link } from "react-router-dom";
import type { PackageCardRow } from "../../../shared/types";
import PackImage from "./PackImage";

export default function PackageCard({ p }: { p: PackageCardRow }) {
  return (
    <Link to={`/packages/${p.id}`} className="pcard">
      <PackImage id={p.id} name={p.name} activities={p.activities} height={210}>
        <span className="pill">{p.duration_days} days</span>
        {p.avg_rating && <em className="rating">★ {p.avg_rating}</em>}
      </PackImage>
      <div className="pcard-body">
        <h3>{p.name}</h3>
        <p className="muted">📍 {p.destinations.join(" · ") || "Multiple stops"}</p>
        <div className="pcard-foot">
          <span className="price">
            ₹{Number(p.base_price).toLocaleString("en-IN")} <small>per person</small>
          </span>
          <span className="view">View →</span>
        </div>
      </div>
    </Link>
  );
}

// END