import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/Logo-Uk-hills.png";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/packages", label: "Packages" },
  { to: "/adventures", label: "Adventures" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Header({ onBook }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <header className="header" data-scrolled={scrolled}>
        <div className="header__bar">
          <Link to="/" className="brand" aria-label="UK Hills home">
            <img src={Logo} alt="Logo" />
            <span className="brand__name">
              <strong>UK HILLS</strong>
              <small>Himalayan Sanskriti</small>
            </span>
          </Link>

          <nav className="nav" data-open={open} aria-label="Main">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="nav__link">{l.label}</NavLink>
            ))}
            {user ? (
              <>
                <NavLink to="/my-trips" className="nav__link">My Trips</NavLink>
                <button
                  className="nav__link nav__logout"
                  onClick={async () => { await logout(); navigate("/"); }}
                >
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/login" className="nav__link">Log in</NavLink>
            )}
          </nav>

          <button className="btn btn--primary btn--sm header__cta" onClick={() => onBook()}>Book a trip</button>

          <button
            className="menu-btn"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>
    </>
  );
}
