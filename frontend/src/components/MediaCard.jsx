import StarRating from "./StarRating";

export default function MediaCard({
  item,
  onMarkWatched,
  onMarkUnwatched,
  onEdit,
  onDelete,
  onRated,
  busy,
}) {
  const isWatched = item.status === "Watched";

  return (
    <article className="media-card card">
      <div className="media-card-header">
        <div>
          <h3>{item.title}</h3>
          <span className="badge">{item.type}</span>
        </div>
        <div className="media-card-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(item)} disabled={busy}>
            Edit
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(item)} disabled={busy}>
            Delete
          </button>
        </div>
      </div>

      <div className="media-card-body">
        {isWatched ? (
          <>
            <StarRating
              mediaId={item.id}
              rating={item.rating}
              disabled={busy}
              onRated={onRated}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onMarkUnwatched(item)}
              disabled={busy}
            >
              Mark as Unwatched
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onMarkWatched(item)}
            disabled={busy}
          >
            Mark as Watched
          </button>
        )}
      </div>
    </article>
  );
}
