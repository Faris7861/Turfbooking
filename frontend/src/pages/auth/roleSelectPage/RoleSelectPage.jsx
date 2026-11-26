import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFutbol, faBuilding, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import "../auth.css";

const roles = [
  {
    id: 3,
    label: "Player / User",
    desc: "Search turfs by name or city, compare hourly rates, check live slots, and book your pitch.",
    icon: faFutbol,
  },
  {
    id: 2,
    label: "Turf Owner (Client)",
    desc: "Manage your venues, inspect online & walk-in bookings, and record offline slot reservations.",
    icon: faBuilding,
  },
  {
    id: 1,
    label: "Administrator",
    desc: "Approve turf owners, monitor platform bookings, and activate or moderate listed turfs.",
    icon: faShieldHalved,
  },
];

export default function RoleSelectPage() {
  const navigate = useNavigate();

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-dot" />
          TurfBook
        </Link>

        <h1 className="auth-title">Choose how you want to sign in</h1>
        <p className="auth-subtitle">
          Select your portal below to log in or create an account.
        </p>

        <div className="role-grid">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              className="role-card"
              onClick={() => navigate("/login", { state: { role_id: r.id } })}
            >
              <span className="role-icon">
                <FontAwesomeIcon icon={r.icon} />
              </span>
              <h3 className="role-card-title">{r.label}</h3>
              <p className="role-card-desc">{r.desc}</p>
              <span className="role-card-cta">Continue as {r.label.split(" ")[0]} →</span>
            </button>
          ))}
        </div>

        <div className="auth-footer">
          <span>Want to browse available venues first?</span>
          <Link to="/" className="auth-link-btn">
            Explore Turfs →
          </Link>
        </div>
      </div>
    </div>
  );
}
