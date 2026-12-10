import { Link } from "react-router-dom";
import { assetImage } from "../lib/images";

const VALUES = [
  { icon: "🏡", title: "Our roots", text: "Uttarakhand is not just a destination for us. It is our home, shaped by its traditions, stories, festivals and values." },
  { icon: "🌿", title: "Why UK Hills exists", text: "To share the real Uttarakhand: hidden villages, untouched landscapes, ancient traditions and warm communities." },
  { icon: "🎒", title: "What we offer", text: "Trekking and camping, pilgrimage tours, river rafting, village experiences, food trails and family getaways." },
  { icon: "🤝", title: "Supporting communities", text: "We promote local guides, homestays, artisans and businesses so tourism benefits the people who live here." },
  { icon: "🎭", title: "Culture & heritage", text: "Folk songs, fairs, architecture and customs are priceless. We help protect them for future generations." },
  { icon: "🏔️", title: "Our promise", text: "Every recommendation comes from local knowledge and genuine love for Uttarakhand." },
];

export default function About({ onBook }) {
  return (
    <>
      <section className="about-hero">
        <img src={assetImage("Kedarkantha.jpg")} alt="" />
        <div className="about-hero__shade" />
        <div className="container about-hero__text anim-in">
          <span className="eyebrow">About UK Hills</span>
          <h1>Born in Uttarakhand, inspired by the Himalayas</h1>
          <p>More than a travel platform. We are part of these mountains.</p>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="stack reveal">
            <span className="eyebrow">Our story</span>
            <p className="pull-quote">
              UK Hills was created by people who belong to Uttarakhand. Every trail, village, river and temple holds memories that connect us to this land.
            </p>
          </div>
          <div className="stack reveal delay-1">
            <p className="muted">
              We created UK Hills to share the real Uttarakhand with the world. Beyond popular tourist spots lies a region filled with hidden villages, untouched landscapes and ancient traditions.
            </p>
            <p className="muted">
              Our mission is to help travellers experience this authentic side of the Himalayas, from trekking and camping to pilgrimage tours and village experiences.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">What we stand for</span>
            <h2>Six things we never compromise</h2>
          </div>
          <div className="grid grid-3">
            {VALUES.map((v, i) => (
              <article key={v.title} className={`value card reveal delay-${(i % 4) + 1}`}>
                <span className="value__icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="band reveal">
            <p>Uttarakhand is not just where we travel. It is where we belong.</p>
            <div className="band__actions">
              <Link className="btn btn--primary" to="/packages">Explore trips</Link>
              <button className="btn btn--ghost" onClick={() => onBook()}>Plan a trip</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
