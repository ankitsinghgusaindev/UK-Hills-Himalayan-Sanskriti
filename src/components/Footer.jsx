import { Link } from "react-router-dom";
import Logo from "../assets/Logo-Uk-hills.png";

const PLACES = ["Rishikesh", "Auli", "Chopta", "Mussoorie", "Nainital"];

export default function Footer({ onBook }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <div>
            <h2>Ready for your next Himalayan escape?</h2>
            <p>Pick a trek or tell us what you love. We will plan the rest.</p>
          </div>
          <button className="btn btn--primary btn--lg" onClick={() => onBook()}>Book your trip</button>
        </div>

        <div className="footer__grid">
          <div className="footer__about">
            <Link to="/" className="brand">
              <img src={Logo} alt="" />
              <div className="brand__name"><strong>UK HILLS</strong><small>Himalayan Sanskriti</small></div>
            </Link>
          </div>

          <div>
            <h4>Explore</h4>
            <ul className="footer__list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/packages">Packages</Link></li>
              <li><Link to="/adventures">Adventures</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4>Popular places</h4>
            <ul className="footer__list">
              {PLACES.map((p) => (
                <li key={p}><Link to={`/packages?q=${encodeURIComponent(p)}`}>{p}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Get in touch</h4>
            <ul className="footer__list">
              <li><span>📍 Dehradun, Uttarakhand</span></li>
              <li><span>📞 +91 98765 43210</span></li>
              <li><span>📧 support@ukhills.com</span></li>
              <li><span>🕘 Monday – Sunday · 8 AM – 8 PM</span></li>
            </ul>
          </div>
        </div>
            <div className="footer__socials">
              <span>WhatsApp</span><span>Instagram</span><span>Facebook</span><span>Youtube</span>
            </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} UK Hills. All rights reserved.</span>
          <span>Privacy Policy · Terms & Conditions</span>
        </div>
      </div>
    </footer>
  );
}
