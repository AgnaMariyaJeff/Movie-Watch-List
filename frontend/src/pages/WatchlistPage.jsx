import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import MediaCard from "../components/MediaCard";
import MediaForm from "../components/MediaForm";
import Tabs from "../components/Tabs";

export default function WatchlistPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Unwatched");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("media/", { params: { status: activeTab } });
      setItems(data);
    } catch {
      setError("Unable to load your watchlist. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleAdd = async (payload) => {
    setSubmitting(true);
    try {
      await api.post("media/", { ...payload, status: "Unwatched" });
      await fetchMedia();
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (payload) => {
    setSubmitting(true);
    try {
      await api.patch(`media/${editingItem.id}/`, payload);
      setEditingItem(null);
      await fetchMedia();
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkWatched = async (item) => {
    setBusyId(item.id);
    try {
      await api.patch(`media/${item.id}/`, { status: "Watched" });
      await fetchMedia();
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkUnwatched = async (item) => {
    setBusyId(item.id);
    try {
      await api.patch(`media/${item.id}/`, { status: "Unwatched" });
      await fetchMedia();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Delete "${item.title}" from your watchlist?`);
    if (!confirmed) return;

    setBusyId(item.id);
    try {
      await api.delete(`media/${item.id}/`);
      await fetchMedia();
    } finally {
      setBusyId(null);
    }
  };

  const handleRated = (updatedItem) => {
    setItems((current) => current.map((entry) => (entry.id === updatedItem.id ? updatedItem : entry)));
  };

  const emptyMessage =
    activeTab === "Unwatched"
      ? "No items in your To Watch list yet."
      : "No watched media yet.";

  return (
    <div className="watchlist-page">
      <header className="page-header">
        <div>
          <h1>My Watchlist</h1>
          <p className="subtitle">Welcome, {user?.username}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {editingItem ? (
        <MediaForm
          initialData={editingItem}
          onSubmit={handleEdit}
          submitting={submitting}
          onCancel={() => setEditingItem(null)}
        />
      ) : (
        <MediaForm onSubmit={handleAdd} submitting={submitting} />
      )}

      <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

      {loading && <p className="loading-text">Loading your watchlist...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && items.length === 0 && <p className="empty-state">{emptyMessage}</p>}

      {!loading && !error && items.length > 0 && (
        <div className="media-list">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              busy={busyId === item.id}
              onMarkWatched={handleMarkWatched}
              onMarkUnwatched={handleMarkUnwatched}
              onEdit={setEditingItem}
              onDelete={handleDelete}
              onRated={handleRated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
