import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { assetImage } from "../lib/images";

export default function Auth({ mode = "login" }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/my-trips";

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const switchLink = isLogin ? "/register" : "/login";

  return (
    <section className="auth">
      <aside className="auth__visual">
        <img src={assetImage("Valleyofflower.jpg")} alt="" />
        <div className="auth__shade" />
        <div className="auth__quote anim-in">
          <span className="eyebrow">Explorer account</span>
          <h2>Book treks, pay securely and track every trip.</h2>
        </div>
      </aside>

      <div className="auth__panel">
        <div className="card auth__card anim-in">
          <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="muted">{isLogin ? "Log in to book treks and view your trips." : "Sign up to book treks and track your bookings."}</p>

          <form className="stack" onSubmit={onSubmit}>
            {!isLogin && (
              <>
                <label className="field"><span>Full name</span><input className="input" name="name" value={form.name} onChange={onChange} required /></label>
                <label className="field"><span>Phone</span><input className="input" name="phone" value={form.phone} onChange={onChange} required /></label>
              </>
            )}
            <label className="field"><span>Email</span><input className="input" type="email" name="email" value={form.email} onChange={onChange} required /></label>
            <label className="field">
              <span>Password</span>
              <input className="input" type="password" name="password" value={form.password} onChange={onChange} minLength={isLogin ? 1 : 8} required
                placeholder={isLogin ? "" : "At least 8 characters"} />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={busy}>
              {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <p className="muted center small">
            {isLogin ? "New here? " : "Already registered? "}
            <Link className="link-arrow" to={switchLink} state={location.state}>{isLogin ? "Create an account" : "Log in"}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
