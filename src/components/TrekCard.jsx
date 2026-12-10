import { trekImage } from "../lib/images";
import { formatINR } from "../lib/format";

// A single trek or trip. Used on Home, Packages and anywhere else treks are listed.
export default function TrekCard({ trek, onBook, delay = 0 }) {
  return (
    <article className="trek reveal" style={{ animationDelay: `${delay * 0.08}s` }}>
      <div className="trek__media">
        <img src={trekImage(trek.title)} alt="" loading="lazy" />
        <span className="trek__tag">{trek.purpose || "Trip"}</span>
        <span className="trek__place">📍 {trek.district || "Uttarakhand"}</span>
      </div>
      <div className="trek__body">
        <h3>{trek.title}</h3>
        <div className="trek__meta">
          <span>🕒 {trek.duration || "Flexible"}</span>
          <span>🌿 {trek.best_season || "All year"}</span>
        </div>
        <div className="trek__foot">
          <div className="price">
            <small>From</small>
            <strong>{trek.price ? formatINR(trek.price * 100) : "On request"}</strong>
            <small>per person</small>
          </div>
          <button className="btn btn--primary btn--sm" onClick={() => onBook(trek.title)}>Book</button>
        </div>
      </div>
    </article>
  );
}
