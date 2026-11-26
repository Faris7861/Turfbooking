import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../auth.css";
import usePost from "../../../hooks/usePost";

const ROLE_OPTIONS = [
  { id: 3, label: "Player" },
  { id: 2, label: "Turf Owner" },
  { id: 1, label: "Admin" },
];

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [roleId, setRoleId] = useState(Number(location.state?.role_id) || 3);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [localError, setLocalError] = useState("");

  const { loading, error, setError, execute } = usePost("/api/auth/register");

  const handleRegister = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!form.username.trim() || !form.email.trim() || !form.password) {
      setLocalError("All fields are required.");
      return;
    }

    const res = await execute({
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      role_id: roleId,
    });
    if (!res) return;

    navigate("/login", { state: { role_id: roleId } });
  };

  const displayError = localError || (error && (error.message || error));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-dot" />
          TurfBook
        </Link>

        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join TurfBook to book slots or list your venue.</p>

        <div className="role-tabs" role="tablist" aria-label="Account Role">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`role-tab ${roleId === opt.id ? "active" : ""}`}
              onClick={() => {
                setRoleId(opt.id);
                setError(null);
                setLocalError("");
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {displayError && <div className="alert alert-error">{displayError}</div>}

        <form className="auth-form" onSubmit={handleRegister}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-username">
              Username
            </label>
            <input
              id="reg-username"
              className="form-input"
              type="text"
              placeholder="Choose a username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email address
            </label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              className="form-input"
              type="password"
              placeholder="Minimum 4 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading
              ? "Creating account..."
              : `Register as ${ROLE_OPTIONS.find((r) => r.id === roleId)?.label}`}
          </button>
        </form>

        <div className="auth-footer">
          <span>
            Already registered?{" "}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => navigate("/login", { state: { role_id: roleId } })}
            >
              Sign in
            </button>
          </span>
          <Link to="/roles" className="auth-link-btn">
            Switch portal
          </Link>
        </div>
      </div>
    </div>
  );
}
