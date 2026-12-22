import { memo } from "react";
import { STATUSES } from "../utils/catalog";

function getStatusClass(status) {
  if (status === "In Conservation") {
    return "status-tag status-tag--dark";
  }
  if (status === "Vault Storage" || status === "On Loan") {
    return "status-tag status-tag--subtle";
  }
  return "status-tag";
}

const ArtworkCard = memo(function ArtworkCard({ artwork, onStatusChange, onDelete }) {
  return (
    <article className="artwork-card" data-artwork-id={artwork.id}>
      <div className="artwork-top">
        <div>
          <p className="accession-code">{artwork.accessionId}</p>
          <h3>{artwork.title}</h3>
          <p className="artwork-meta">
            {artwork.artist} &middot; {artwork.year} &middot; {artwork.department}
          </p>
        </div>
        <span className={getStatusClass(artwork.status)}>{artwork.status}</span>
      </div>

      <p className="artwork-gallery">
        <strong>Location:</strong> {artwork.gallery}
      </p>

      {artwork.notes && <p className="artwork-notes">{artwork.notes}</p>}

      <div className="artwork-actions">
        <div className="status-control">
          <label htmlFor={`status-${artwork.id}`} className="sr-only">
            Display status for {artwork.title}
          </label>
          <select
            id={`status-${artwork.id}`}
            aria-label={`Update status for ${artwork.title}`}
            value={artwork.status}
            onChange={(event) => onStatusChange(artwork.id, event.target.value)}
          >
            {STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-compact"
          aria-label={`Remove ${artwork.title} from catalog`}
          onClick={() => onDelete(artwork.id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
});

export default ArtworkCard;
