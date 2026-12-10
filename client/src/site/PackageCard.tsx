import { Link } from "react-router-dom";
import type { PackageCardRow } from "../../../shared/types";
import { emojiFor, gradient } from "./ui";

export default function PackageCard({ p }: { p: PackageCardRow }) {
  return (
    <Link to={`/packages/${p.id}`} className="pcard">
      <div className="pcard-img" style={{ background: gradient(p.id) }}>
        <span>{emojiFor(p.activities)}</span>
        {p.avg_rating && <em className="rating">★ {p.avg_rating}</em>}
      </div>
      <div className="pcard-body">
        <h3>{p.name}</h3>
        <p className="muted">{p.destinations.join(" · ") || "Multiple stops"}</p>
        <p className="muted">{p.duration_days} days</p>
        <p className="price">
          ₹{Number(p.base_price).toLocaleString("en-IN")} <small>per person</small>
        </p>
      </div>
    </Link>
  );
}