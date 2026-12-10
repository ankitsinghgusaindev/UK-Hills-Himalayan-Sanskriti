import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { assetImage, trekImage } from "../lib/images";
import TrekCard from "../components/TrekCard";
import adventures from "../data/adventures.json";
import { Ridge, Snowfall, PrayerFlags } from "../components/Himalaya";

const CATEGORIES = [
  { label: "Trekking", purpose: "Trekking", image: "Trekking" },
  { label: "Pilgrimage", purpose: "Pilgrimage", image: "Kedarnath" },
  { label: "Adventure", purpose: "Adventure", image: "Paragliding" },
  { label: "Camping", purpose: "Camping", image: "Camping" },
  { label: "Leisure", purpose: "Leisure", image: "Nainital" },
  { label: "Family", purpose: "Family", image: "Rishikesh" },
];

const STEPS = [
  {
    n: "01",
    title: "Choose your trip",
    text: "Browse treks, temples and adventures. Filter by district or the kind of journey you want.",
  },
  {
    n: "02",
    title: "Pay with GST shown",
    text: "You see the base price, GST and the total before you pay. Pay securely online in seconds.",
  },
  {
    n: "03",
    title: "Get confirmed",
    text: "Your slot is confirmed instantly. A travel advisor calls you within 24 hours to plan the details.",
  },
];

const MARQUEE = [
  "Kedarkantha",
  "Har Ki Dun",
  "Valley of Flowers",
  "Auli",
  "Chopta",
  "Rishikesh",
  "Mussoorie",
  "Nainital",
  "Gangotri",
  "Dayara Bugyal",
];

export default function Home({ onBook }) {
  const navigate = useNavigate();
  const [treks, setTreks] = useState([]);
  const [q, setQ] = useState("");
  const [purpose, setPurpose] = useState("");

  useEffect(() => {
    api("/treks")
      .then((d) => setTreks(d.treks))
      .catch(() => {});
  }, []);

  const districts = new Set(treks.map((t) => t.district).filter(Boolean));
  const featured = treks
    .filter((t) => ["Trekking", "Adventure", "Pilgrimage"].includes(t.purpose))
    .slice(0, 8);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (purpose) p.set("purpose", purpose);
    navigate(`/packages?${p}`);
  };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <PrayerFlags />
        <Snowfall />
        <div className="cloud cloud--a" aria-hidden="true" />
        <div className="cloud cloud--b" aria-hidden="true" />
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="eyebrow anim-in">
              The Himalayas
            </span>
            <h1 className="hero__title anim-in delay-1">
              Every peak tells a story.<br></br><span className="gradient-text"> Go hear it !!</span>
            </h1>
            <p className="hero__lead anim-in delay-2">
              Snow-capped peaks, green bugyals and the pilgrim trails of
              Uttarakhand, planned with the people who call these hills home.
            </p>

            <form
              className="search anim-in delay-3"
              onSubmit={search}
              role="search"
            >
              <label className="search__field">
                <span>Where to</span>
                <input
                  className="search__input"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Trek, temple or place"
                />
              </label>
              <label className="search__field">
                <span>Type</span>
                <select
                  className="search__input"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                >
                  <option value="">Any</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.purpose}>{c.purpose}</option>
                  ))}
                </select>
              </label>
              <button className="btn btn--primary search__btn" type="submit">
                Search
              </button>
            </form>

            <div className="hero__actions anim-in delay-4">
              <Link className="btn btn--ghost" to="/packages">
                Explore all trips
              </Link>
              <button className="link-arrow" onClick={() => onBook()}>
                Plan a custom trip
              </button>
            </div>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <figure className="hero__photo hero__photo--main">
              <img src={assetImage("Kedarkantha.jpg")} alt="" />
            </figure>
            <figure className="hero__photo hero__photo--small">
              <img src={assetImage("Valleyofflower.jpg")} alt="" />
            </figure>
            {/* <div className="float-card float-card--a">
              <strong>{treks.length || "—"}</strong>
              <span>Trips across Uttarakhand</span>
            </div> */}
            {/* <div className="float-card float-card--b">
              <span className="float-card__dot" /> GST shown before you pay
            </div> */}
          </div>
        </div>
        <Ridge />
      </section>

      {/* ---------- Marquee ---------- */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>
              {m}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Categories ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Find your journey</span>
            <h2>Pick the kind of trip you love</h2>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c, i) => (
              <Link
                key={c.label}
                to={`/packages?purpose=${c.purpose}`}
                className={`cat reveal delay-${(i % 4) + 1}`}
              >
                <img src={trekImage(c.image)} alt="" loading="lazy" />
                <span className="cat__label">{c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Featured treks ---------- */}
      <section className="section section--tinted">
        <div className="container">
          <div className="section-head section-head--row">
            <div className="section-head">
              <span className="eyebrow">Popular this season</span>
              <h2>Treks & journeys to start with</h2>
            </div>
            <Link className="link-arrow" to="/packages">
              All trips
            </Link>
          </div>
          {featured.length === 0 && <p className="muted">Loading trips…</p>}
          <div className="track">
            {featured.map((t, i) => (
              <TrekCard key={t.id} trek={t} delay={i} onBook={onBook} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">How it works</span>
            <h2>From idea to confirmed in three steps</h2>
          </div>
          <ol className="steps-flow">
            {STEPS.map((s, i) => (
              <li key={s.n} className={`step-card reveal delay-${i + 1}`}>
                <span className="step-card__n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Adventures ---------- */}
      <section className="section section--tinted">
        <div className="container">
          <div className="section-head section-head--row">
            <div className="section-head">
              <span className="eyebrow">Adventures</span>
              <h2>Beyond the trail</h2>
            </div>
            <Link className="link-arrow" to="/adventures">
              All adventures
            </Link>
          </div>
          <div className="grid grid-4">
            {adventures.slice(0, 4).map((a, i) => (
              <Link
                to="/adventures"
                key={a.title}
                className={`adv reveal delay-${i + 1}`}
              >
                <div className="adv__media">
                  <img src={assetImage(a.image)} alt="" loading="lazy" />
                  <span className="adv__chip">{a.category}</span>
                </div>
                <div className="adv__body">
                  <h3>{a.title}</h3>
                  <p>
                    📍 {a.location} · {a.duration}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- About teaser ---------- */}
      <section className="section">
        <div className="container split">
          <div className="about-collage reveal">
            <img
              className="about-collage__a"
              src={assetImage("Auli.jpg")}
              alt=""
              loading="lazy"
            />
            <img
              className="about-collage__b"
              src={assetImage("Chopta.jpg")}
              alt=""
              loading="lazy"
            />
          </div>
          <div className="stack reveal">
            <span className="eyebrow">Why travel with us</span>
            <h2 className="section-title">We are part of these mountains</h2>
            <p className="muted lead">
              Every recommendation comes from local knowledge and real
              experience. We help you discover the stories, people and
              traditions behind each place.
            </p>
            <ul className="check-list">
              <li>
                <b>Local guides and homestays.</b> Your money supports the
                communities that welcome you.
              </li>
              <li>
                <b>Culture first.</b> Folk traditions, fairs and villages are
                part of every journey.
              </li>
              <li>
                <b>Transparent pricing.</b> GST is shown on every booking,
                before you pay.
              </li>
            </ul>
            <div>
              <Link className="btn btn--ghost" to="/about">
                Read our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="section section--tinted">
        <div className="container grid grid-4">
          <div className="stat reveal">
            <strong>{treks.length || "—"}</strong>
            <span>Trips and treks</span>
          </div>
          <div className="stat reveal delay-1">
            <strong>{districts.size || "—"}</strong>
            <span>Districts explored</span>
          </div>
          <div className="stat reveal delay-2">
            <strong>{adventures.length}</strong>
            <span>Adventure experiences</span>
          </div>
          <div className="stat reveal delay-3">
            <strong>24×7</strong>
            <span>Transport coordination</span>
          </div>
        </div>
      </section>
    </>
  );
}
