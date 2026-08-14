import { useState } from "react";

export default function MediaForm({ onSubmit, submitting, initialData, onCancel }) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [type, setType] = useState(initialData?.type || "Movie");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      await onSubmit({ title: title.trim(), type });
      if (!initialData) {
        setTitle("");
        setType("Movie");
      }
    } catch (err) {
      const message =
        err.response?.data?.title?.[0] ||
        err.response?.data?.detail ||
        "Unable to save media. Please try again.";
      setError(message);
    }
  };

  return (
    <form className="media-form card" onSubmit={handleSubmit}>
      <h2>{initialData ? "Edit Media" : "Add to Watchlist"}</h2>
      <label htmlFor="title">Title</label>
      <input
        id="title"
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Enter movie or TV show title"
        disabled={submitting}
      />

      <label htmlFor="type">Type</label>
      <select
        id="type"
        value={type}
        onChange={(event) => setType(event.target.value)}
        disabled={submitting}
      >
        <option value="Movie">Movie</option>
        <option value="TV">TV</option>
      </select>

      {error && <p className="error-text">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : initialData ? "Save Changes" : "Add Item"}
        </button>
        {initialData && onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
