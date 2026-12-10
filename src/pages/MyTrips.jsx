import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { payForBooking } from "../lib/payment";
import { formatDate, formatINR } from "../lib/format";

const STATUS_CLASS = {
  confirmed: "badge--ok", paid: "badge--ok", completed: "badge--info",
  pending: "badge--warn", cancelled: "badge--bad", failed: "badge--bad",
};

export default function MyTrips({ onBook }) {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await api("/bookings/mine");
      setBookings(d.bookings);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pay = async (id) => {
    setPayingId(id);
    setError("");
    try {
      await payForBooking(id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setPayingId(null);
    }
  };

  return (
    <>
      <header className="page-head">
        <div className="container">
          <span className="eyebrow">My trips</span>
          <h1>Your <span className="gradient-text">adventures</span></h1>
          <p className="muted">Bookings, payments and trip details in one place.</p>
        </div>
      </header>

      <section className="section section--top">
        <div className="container">
          {error && <p className="form-error">{error}</p>}
          {bookings === null && !error && <p className="muted">Loading your trips…</p>}

          {bookings?.length === 0 && (
            <div className="empty">
              <span className="empty__icon">🎒</span>
              <p>You have not booked a trek yet.</p>
              <div className="modal-actions">
                <Link className="btn btn--primary" to="/packages">Explore treks</Link>
                <button className="btn btn--ghost" onClick={() => onBook()}>Plan a custom trip</button>
              </div>
            </div>
          )}

          <div className="grid grid-2 trip-grid">
            {bookings?.map((b, i) => (
              <article key={b.id} className="trip card reveal" style={{ animationDelay: `${(i % 6) * 0.07}s` }}>
                <div className="trip__head">
                  <div>
                    <small className="muted">Ref {b.reference}</small>
                    <h3>{b.trek_title}</h3>
                  </div>
                  <span className={`badge ${STATUS_CLASS[b.booking_status] || ""}`}>{b.booking_status}</span>
                </div>

                <ul className="trip__meta">
                  <li>📅 {formatDate(b.travel_date)} → {formatDate(b.return_date)}</li>
                  <li>👥 {b.adults} adult(s){b.children ? `, ${b.children} child(ren)` : ""}</li>
                  <li>🧾 Base {formatINR(b.base_amount)} + GST {b.gst_rate}% {formatINR(b.gst_amount)}</li>
                </ul>

                <div className="trip__foot">
                  <strong className="trip__total">{formatINR(b.total_amount)}</strong>
                  {b.payment_status === "paid" ? (
                    <span className="badge badge--ok">Paid</span>
                  ) : (
                    <button className="btn btn--primary btn--sm" disabled={payingId === b.id} onClick={() => pay(b.id)}>
                      {payingId === b.id ? "Opening payment…" : "Pay now"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
