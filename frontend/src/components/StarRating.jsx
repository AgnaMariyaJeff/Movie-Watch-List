import { useState } from "react";
import api from "../api/axios";

export default function StarRating({ mediaId, rating, disabled, onRated }) {
  const [hoverRating, setHoverRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const displayRating = hoverRating || rating || 0;

  const handleRate = async (value) => {
    if (disabled || saving) return;

    setSaving(true);
    setError("");

    try {
      const { data } = await api.patch(`media/${mediaId}/`, { rating: value });
      onRated(data);
    } catch {
      setError("Unable to save rating. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="star-rating">
      <div className="stars" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= displayRating ? "star-filled" : ""}`}
            disabled={disabled || saving}
            onMouseEnter={() => !disabled && setHoverRating(star)}
            onClick={() => handleRate(star)}
            aria-label={`Rate ${star} stars`}
          >
            ★
          </button>
        ))}
      </div>
      {saving && <span className="hint-text">Saving...</span>}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}
