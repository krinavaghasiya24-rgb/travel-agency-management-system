import { useEffect, useState } from "react";
import { apiGet } from "../api";
import Stars from "./Stars";
import type { FeaturedReview } from "../../../shared/types";

export default function Testimonials() {
  const [reviews, setReviews] = useState<FeaturedReview[] | null>(null);

  useEffect(() => {
    apiGet<FeaturedReview[]>("/reviews/featured")
      .then(setReviews)
      .catch(() => setReviews([]));
  }, []);

  if (reviews === null) return null;

  return (
    <section className="section">
      <h2 className="section-title">What travellers say</h2>
      <p className="section-sub">Real reviews from completed trips</p>
      {reviews.length === 0 && (
        <p className="muted" style={{ textAlign: "center" }}>
          Reviews will appear here after our first travellers return.
        </p>
      )}
      <div className="quote-grid">
        {reviews.map((r) => (
          <div key={r.id} className="quote">
            <Stars value={r.rating} />
            <p>“{r.comment}”</p>
            <strong>{r.reviewer}</strong> <span className="muted">· {r.package_name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// END