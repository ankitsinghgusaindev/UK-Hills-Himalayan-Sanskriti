import { lazy, Suspense, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";

const Home = lazy(() => import("./pages/Home"));
const Packages = lazy(() => import("./pages/Packages"));
const Adventures = lazy(() => import("./pages/Adventures"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Auth = lazy(() => import("./pages/Auth"));
const MyTrips = lazy(() => import("./pages/MyTrips"));
const BookingModal = lazy(() => import("./components/BookingModal"));

const Loader = () => <div className="page-loader" role="status" aria-label="Loading"><span /></div>;

// Customer-only pages send guests to login and bring them back afterwards.
function RequireLogin({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default function App() {
  const location = useLocation();
  // One booking modal for the whole site, so every "Book" button uses the same flow.
  const [bookingFor, setBookingFor] = useState(null);
  const openBooking = (destination = "Custom Tour Inquiry") => setBookingFor(destination);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header onBook={openBooking} />

      <Suspense fallback={<Loader />}>
        <main id="main" key={location.pathname.split("/")[1] || "home"} className="page">
          <Routes>
            <Route path="/" element={<Home onBook={openBooking} />} />
            <Route path="/packages" element={<Packages onBook={openBooking} />} />
            <Route path="/adventures" element={<Adventures onBook={openBooking} />} />
            <Route path="/about" element={<About onBook={openBooking} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/my-trips" element={<RequireLogin><MyTrips onBook={openBooking} /></RequireLogin>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {bookingFor && <BookingModal destination={bookingFor} onClose={() => setBookingFor(null)} />}
      </Suspense>

      <Footer onBook={openBooking} />
    </>
  );
}
