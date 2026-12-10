import { Link } from "react-router-dom";
import { formatDate, formatINR } from "../lib/format";

export default function SuccessBooking({ booking, onClose }) {
  return (
    <div className="success">
      <div className="checkmark">✓</div>
      <h2 className="center">Your adventure awaits</h2>
      <p className="muted center">Payment received for <b>{booking.trek_title}</b>. See you on the trail.</p>

      <div className="card-plain">
        <div className="row"><span>Reference</span><code>{booking.reference}</code></div>
        <div className="row"><span>Travel</span><b>{formatDate(booking.travel_date)}</b></div>
        <div className="row"><span>Total paid</span><b>{formatINR(booking.total_amount)} (incl. GST {booking.gst_rate}%)</b></div>
        <div className="row"><span>Status</span><span className="badge badge--ok">Confirmed</span></div>
      </div>

      <p className="muted small center">A travel advisor will call you within 24 hours.</p>

      <div className="modal-actions">
        <button className="btn btn--ghost" onClick={() => window.print()}>Print summary</button>
        <Link className="btn btn--primary" to="/my-trips" onClick={onClose}>View my trips</Link>
      </div>
    </div>
  );
}
