import { useState } from "react";
import { apiPost, errorMessage } from "../api";
import type { CreateReviewRequest } from "../../../shared/types";

export default function ReviewForm(props: {
  bookingId: number;
  packageName: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (rating === 0) {
      setError("Please choose a star rating");
      return;
    }
    setError("");
    setBusy(true);
    const body: CreateReviewRequest = { booking_id: props.bookingId, rating, comment };
    try {
      await apiPost<{ id: number }>("/my/reviews", body);
      props.onDone();
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h3>How was {props.packageName}?</h3>
      {error && <div className="error">{error}</div>}
      <div style={{ marginBottom: 10 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            style={{
              background: "none",
              border: 0,
              cursor: "pointer",
              fontSize: 34,
              color: rating >= n ? "#f0b429" : "#d8d3dc",
            }}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        style={{ width: "100%", minHeight: 90, padding: 10 }}
        placeholder="Tell other travellers about your trip (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn accent" disabled={busy} onClick={() => void submit()}>
          {busy ? "Sending…" : "Submit review"}
        </button>
        <button className="btn" onClick={props.onCancel}>Cancel</button>
      </div>
    </div>
  );
}

// END