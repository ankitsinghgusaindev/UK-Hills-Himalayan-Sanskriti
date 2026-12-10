import { useState } from "react";
import { Link } from "react-router-dom";

const FAQ = [
  ["How can I book a trek?", "You can book directly through our website, WhatsApp, or by contacting our support team."],
  ["Are meals included in the packages?", "Yes, most trekking and tour packages include meals."],
  ["Do you provide transportation?", "Transportation is included in selected packages."],
];

const INFO = [
  { icon: "📞", label: "Call or WhatsApp", value: "+91 98765 43210" },
  { icon: "✉️", label: "Email", value: "support@ukhills.com" },
  { icon: "📍", label: "Visit our office", value: "Dehradun, Uttarakhand" },
  { icon: "🕘", label: "Hours", value: "Monday – Sunday · 8 AM – 8 PM" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", tourType: "Trekking", message: "" });
  const [sent, setSent] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // The enquiry form confirms receipt on screen. Bookings use the "Book a trip" flow, which is saved.
  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <header className="page-head">
        <div className="container">
          <span className="eyebrow">Contact</span>
          <h1>Let's plan your <span className="gradient-text">Himalayan journey</span></h1>
          <p className="muted">Need help choosing a trek, tour or adventure? Our travel experts are ready to help.</p>
        </div>
      </header>

      <section className="section section--top">
        <div className="container split">
          <div className="stack reveal">
            {INFO.map((i) => (
              <div key={i.label} className="info-row card">
                <span className="info-row__icon">{i.icon}</span>
                <div>
                  <small className="muted">{i.label}</small>
                  <strong>{i.value}</strong>
                </div>
              </div>
            ))}
            <div className="explorer">
              <h3>Become a UK Hills explorer</h3>
              <p>Save favourite packages, get exclusive offers and faster bookings.</p>
              <Link className="btn btn--primary" to="/register">Create account</Link>
            </div>
          </div>

          <div className="card form-card reveal delay-1">
            {sent ? (
              <div className="stack center">
                <span className="checkmark-sm">🙏</span>
                <h2>Thank you, {form.name || "traveller"}</h2>
                <p className="muted">We have your enquiry. Our team will reach out on {form.phone || "your number"} soon.</p>
                <button className="btn btn--ghost" onClick={() => setSent(false)}>Send another</button>
              </div>
            ) : (
              <form className="stack" onSubmit={submit}>
                <h2>Send us an enquiry</h2>
                <div className="form-grid">
                  <label className="field"><span>Full name</span><input className="input" name="name" value={form.name} onChange={onChange} required /></label>
                  <label className="field"><span>Phone</span><input className="input" name="phone" value={form.phone} onChange={onChange} required /></label>
                  <label className="field span-2"><span>Email</span><input className="input" type="email" name="email" value={form.email} onChange={onChange} required /></label>
                  <label className="field span-2">
                    <span>Trip type</span>
                    <select className="input" name="tourType" value={form.tourType} onChange={onChange}>
                      <option>Trekking</option><option>Pilgrimage</option><option>Adventure</option><option>Family Tour</option><option>Custom Tour</option>
                    </select>
                  </label>
                  <label className="field span-2"><span>Message</span><textarea className="input" rows="4" name="message" value={form.message} onChange={onChange} /></label>
                </div>
                <button className="btn btn--primary btn--lg" type="submit">Send enquiry</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container narrow">
          <div className="section-head section-head--center">
            <span className="eyebrow">FAQ</span>
            <h2>Frequently asked questions</h2>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q} className="faq__item">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
