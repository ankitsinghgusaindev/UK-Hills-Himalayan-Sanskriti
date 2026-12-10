import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { payForBooking } from "../lib/payment";
import { formatINR } from "../lib/format";
import SuccessBooking from "./SuccessBooking";

const blankForm = (user, destination) => ({
  fullName: user?.name || "",
  email: user?.email || "",
  phone: user?.phone || "",
  destination: destination || "",
  tourType: "Trekking",
  travelerType: "Solo",
  budget: "",
  travelDate: "",
  returnDate: "",
  adults: 1,
  children: 0,
  accommodation: "Standard",
  transportation: "Yes",
  specialRequest: "",
});

const STEPS = ["Your details", "Review & pay", "Confirmed"];

export default function BookingModal({ destination, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const [treks, setTreks] = useState([]);
  const [form, setForm] = useState(() => blankForm(user, destination));
  const [step, setStep] = useState("form"); // form | review | done
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/treks").then((d) => setTreks(d.treks)).catch(() => {});
  }, []);

  // Fill in the logged-in customer's details once they are known.
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      fullName: f.fullName || user.name,
      email: f.email || user.email,
      phone: f.phone || user.phone || "",
    }));
  }, [user]);

  // Close with Escape.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isKnownTrek = treks.some((t) => t.title === destination);
  const today = new Date().toISOString().slice(0, 10);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const stepIndex = step === "form" ? 0 : step === "review" ? 1 : 2;

  const submitForm = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api("/bookings", { method: "POST", body: form });
      setBooking(d.booking);
      setStep("review");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    setError("");
    setBusy(true);
    try {
      const paid = await payForBooking(booking.id);
      setBooking(paid);
      setStep("done");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Book a trip">
        <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>

        {!user ? (
          <div className="stack center modal-gate">
            <span className="empty__icon">🔐</span>
            <h2>Log in to book</h2>
            <p className="muted">Create a free account or log in so we can save your booking and payment.</p>
            <div className="modal-actions">
              <Link className="btn btn--primary" to="/login" state={{ from: location.pathname }} onClick={onClose}>Log in</Link>
              <Link className="btn btn--ghost" to="/register" state={{ from: location.pathname }} onClick={onClose}>Create account</Link>
            </div>
          </div>
        ) : (
          <>
            {step !== "done" && (
              <>
                <p className="eyebrow">Booking</p>
                <h2 className="modal__title">{destination === "Custom Tour Inquiry" ? "Plan your journey" : destination}</h2>
              </>
            )}

            <ol className="steps" aria-label="Progress">
              {STEPS.map((label, i) => (
                <li key={label} data-state={i < stepIndex ? "done" : i === stepIndex ? "current" : "todo"}>
                  {label}
                </li>
              ))}
            </ol>

            {step === "form" && (
              <form className="stack" onSubmit={submitForm}>
                <div className="form-grid">
                  {isKnownTrek ? (
                    <div className="field span-2">
                      <span>Trek</span>
                      <input className="input" value={destination} readOnly />
                    </div>
                  ) : (
                    <label className="field span-2">
                      <span>Trek / trip</span>
                      <select className="input" name="destination" value={form.destination} onChange={onChange} required>
                        <option value="">Select a trek</option>
                        {treks.map((t) => <option key={t.id} value={t.title}>{t.title} ({t.district})</option>)}
                      </select>
                    </label>
                  )}

                  <label className="field">
                    <span>Full name</span>
                    <input className="input" name="fullName" value={form.fullName} onChange={onChange} required />
                  </label>
                  <label className="field">
                    <span>Phone</span>
                    <input className="input" name="phone" value={form.phone} onChange={onChange} required />
                  </label>
                  <label className="field span-2">
                    <span>Email</span>
                    <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
                  </label>

                  <label className="field">
                    <span>Trip type</span>
                    <select className="input" name="tourType" value={form.tourType} onChange={onChange}>
                      <option>Trekking</option><option>Adventure</option><option>Pilgrimage</option><option>Family Tour</option><option>Custom Tour</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Traveller type</span>
                    <select className="input" name="travelerType" value={form.travelerType} onChange={onChange}>
                      <option>Solo</option><option>Couple</option><option>Family</option><option>Friends Group</option>
                    </select>
                  </label>

                  <label className="field">
                    <span>Travel date</span>
                    <input className="input" type="date" name="travelDate" min={today} value={form.travelDate} onChange={onChange} required />
                  </label>
                  <label className="field">
                    <span>Return date</span>
                    <input className="input" type="date" name="returnDate" min={form.travelDate || today} value={form.returnDate} onChange={onChange} required />
                  </label>

                  <label className="field">
                    <span>Adults</span>
                    <input className="input" type="number" name="adults" min="1" value={form.adults} onChange={onChange} required />
                  </label>
                  <label className="field">
                    <span>Children (half price)</span>
                    <input className="input" type="number" name="children" min="0" value={form.children} onChange={onChange} />
                  </label>

                  <label className="field">
                    <span>Accommodation</span>
                    <select className="input" name="accommodation" value={form.accommodation} onChange={onChange}>
                      <option>Standard</option><option>Deluxe</option><option>Luxury</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Transport included</span>
                    <select className="input" name="transportation" value={form.transportation} onChange={onChange}>
                      <option>Yes</option><option>No</option>
                    </select>
                  </label>

                  <label className="field span-2">
                    <span>Budget (₹, optional)</span>
                    <input className="input" type="number" name="budget" min="0" value={form.budget} onChange={onChange} />
                  </label>
                  <label className="field span-2">
                    <span>Special requests</span>
                    <textarea className="input" rows="3" name="specialRequest" value={form.specialRequest} onChange={onChange} />
                  </label>
                </div>

                {error && <p className="form-error">{error}</p>}

                <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={busy}>
                  {busy ? "Saving…" : "Continue to payment"}
                </button>
              </form>
            )}

            {step === "review" && booking && (
              <div className="stack">
                <div className="card-plain">
                  <div className="row"><span>Trek</span><b>{booking.trek_title}</b></div>
                  <div className="row"><span>Reference</span><code>{booking.reference}</code></div>
                  <div className="row"><span>Travel</span><b>{booking.travel_date} → {booking.return_date}</b></div>
                </div>

                <table className="price-table">
                  <tbody>
                    <tr><td>Base amount</td><td>{formatINR(booking.base_amount)}</td></tr>
                    <tr><td>GST ({booking.gst_rate}%)</td><td>{formatINR(booking.gst_amount)}</td></tr>
                  </tbody>
                  <tfoot>
                    <tr><td>Total payable</td><td>{formatINR(booking.total_amount)}</td></tr>
                  </tfoot>
                </table>

                <p className="muted small">Your slot is confirmed once payment succeeds. Unpaid bookings stay in My Trips.</p>
                {error && <p className="form-error">{error}</p>}

                <button className="btn btn--primary btn--lg btn--block" onClick={pay} disabled={busy}>
                  {busy ? "Opening payment…" : `Pay ${formatINR(booking.total_amount)}`}
                </button>
                <button className="btn btn--ghost btn--block" onClick={onClose}>Pay later from My Trips</button>
              </div>
            )}

            {step === "done" && booking && <SuccessBooking booking={booking} onClose={onClose} />}
          </>
        )}
      </div>
    </div>
  );
}
