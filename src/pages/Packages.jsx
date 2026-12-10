import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import TrekCard from "../components/TrekCard";

const PURPOSES = ["Adventure", "Pilgrimage", "Leisure", "Trekking", "Camping", "Family"];

export default function Packages({ onBook }) {
  const [params, setParams] = useSearchParams();
  const [treks, setTreks] = useState(null);
  const [error, setError] = useState("");

  const q = params.get("q") || "";
  const purpose = params.get("purpose") || "";
  const district = params.get("district") || "";

  useEffect(() => {
    api("/treks").then((d) => setTreks(d.treks)).catch((e) => setError(e.message));
  }, []);

  const districts = useMemo(() => [...new Set((treks || []).map((t) => t.district).filter(Boolean))].sort(), [treks]);

  const list = (treks || []).filter((t) => {
    const text = `${t.title} ${t.district} ${t.purpose}`.toLowerCase();
    return (!q || text.includes(q.toLowerCase())) && (!purpose || t.purpose === purpose) && (!district || t.district === district);
  });

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <>
      <header className="page-head">
        <div className="container">
          <span className="eyebrow">Packages</span>
          <h1>Find your next <span className="gradient-text">trek or tour</span></h1>
          <p className="muted">Filter by district or type of trip. Every package shows its price per person before you book.</p>
        </div>
      </header>

      <section className="section section--top">
        <div className="container listing">
          <aside className="filters" aria-label="Filters">
            <label className="field">
              <span>Search</span>
              <input className="input" placeholder="Trek or place" value={q} onChange={(e) => update("q", e.target.value)} />
            </label>
            <label className="field">
              <span>District</span>
              <select className="input" value={district} onChange={(e) => update("district", e.target.value)}>
                <option value="">All districts</option>
                {districts.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <div className="field">
              <span>Type of trip</span>
              <div className="chip-row">
                <button className="chip" aria-pressed={!purpose} onClick={() => update("purpose", "")}>All</button>
                {PURPOSES.map((p) => (
                  <button key={p} className="chip" aria-pressed={purpose === p} onClick={() => update("purpose", p)}>{p}</button>
                ))}
              </div>
            </div>
            <button className="btn btn--ghost btn--sm" onClick={() => setParams({})}>Clear filters</button>
          </aside>

          <div className="results">
            {error && <p className="form-error">{error}</p>}
            {treks === null && !error && <p className="muted">Loading packages…</p>}
            {treks && <p className="results__count"><b>{list.length}</b> trip{list.length === 1 ? "" : "s"} found</p>}

            <div className="grid grid-3 results__grid">
              {list.map((t, i) => <TrekCard key={t.id} trek={t} delay={i % 6} onBook={onBook} />)}
            </div>

            {treks && list.length === 0 && (
              <div className="empty">
                <span className="empty__icon">🏔️</span>
                <p>No trips match these filters.</p>
                <button className="btn btn--ghost" onClick={() => setParams({})}>Clear filters</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
