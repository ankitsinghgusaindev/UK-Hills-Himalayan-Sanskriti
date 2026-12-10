import { useMemo, useState } from "react";
import { assetImage } from "../lib/images";
import adventures from "../data/adventures.json";

export default function Adventures({ onBook }) {
  const categories = useMemo(() => ["All", ...new Set(adventures.map((a) => a.category))], []);
  const [active, setActive] = useState("All");
  const list = adventures.filter((a) => active === "All" || a.category === active);

  return (
    <>
      <header className="page-head">
        <div className="container">
          <span className="eyebrow">Adventures</span>
          <h1>Beyond the <span className="gradient-text">trail</span></h1>
          <p className="muted">Rafting on the Ganges, paragliding over valleys, snow in Auli and more. Book the activity or add it to a trek.</p>
        </div>
      </header>

      <section className="section section--top">
        <div className="container">
          <div className="chip-row chip-row--center">
            {categories.map((c) => (
              <button key={c} className="chip" aria-pressed={active === c} onClick={() => setActive(c)}>{c}</button>
            ))}
          </div>

          <div className="grid grid-3 adv-grid">
            {list.map((a, i) => (
              <article key={a.title} className="adv reveal" style={{ animationDelay: `${(i % 6) * 0.07}s` }}>
                <div className="adv__media">
                  <img src={assetImage(a.image)} alt="" loading="lazy" />
                  <span className="adv__chip">{a.category}</span>
                </div>
                <div className="adv__body">
                  <h3>{a.title}</h3>
                  <p>📍 {a.location}</p>
                  <p>{a.description}</p>
                  <dl className="spec">
                    <div><dt>Price</dt><dd>{a.price}</dd></div>
                    <div><dt>Duration</dt><dd>{a.duration}</dd></div>
                    <div><dt>Difficulty</dt><dd>{a.difficulty || "—"}</dd></div>
                    <div><dt>Season</dt><dd>{a.bestSeason}</dd></div>
                  </dl>
                  {a.included?.length > 0 && <ul className="tags">{a.included.map((x) => <li key={x}>{x}</li>)}</ul>}
                  <p className="muted small">{a.booking}</p>
                  <button className="btn btn--primary btn--block" onClick={() => onBook()}>Enquire & book</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
