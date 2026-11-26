import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../auth.css";
import usePost from "../../../hooks/usePost";
import { setStoredUser } from "../../../utils/format";

const ROLE_OPTIONS = [
  { id: 3, label: "Player" },
  { id: 2, label: "Turf Owner" },
  { id: 1, label: "Admin" },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [roleId, setRoleId] = useState(Number(location.state?.role_id) || 3);
  const [form, setForm] = useState({ username: "", password: "" });
  const [localError, setLocalError] = useState("");

  const { loading, error, setError, execute } = usePost("/api/auth/login");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!form.username.trim() || !form.password) {
      setLocalError("Please enter both username and password.");
      return;
    }

    const res = await execute({
      username: form.username.trim(),
      password: form.password,
      role_id: roleId,
    });
    if (!res) return;

    setStoredUser(res);

    const redirectFrom = location.state?.from;
    if (res.role_id === 1) {
      navigate("/admin");
    } else if (res.role_id === 2) {
      navigate("/client");
    } else {
      navigate(redirectFrom || "/");
    }
  };

  const displayError = localError || (error && (error.message || error));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-dot" />
          TurfBook
        </Link>

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account to continue.</p>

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

        <form className="auth-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-username">
              Username
            </label>
            <input
              id="login-username"
              className="form-input"
              type="text"
              placeholder="Enter your username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading
              ? "Signing in..."
              : `Sign in as ${ROLE_OPTIONS.find((r) => r.id === roleId)?.label}`}
          </button>
        </form>

        <div className="auth-footer">
          <span>
            New here?{" "}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => navigate("/register", { state: { role_id: roleId } })}
            >
              Create account
            </button>
          </span>
          <Link to="/roles" className="auth-link-btn">
            All portals
          </Link>
        </div>
      </div>
    </div>
  );
}
