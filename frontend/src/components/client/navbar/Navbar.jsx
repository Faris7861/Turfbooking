import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./navbar.css";
import { clearStoredUser, getStoredUser } from "../../../utils/format";

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
    } catch {
      // ignore
    }
    clearStoredUser();
    navigate("/login", { state: { role_id: 2 } });
  };

  const navItems = [
    { path: "/client", label: "Bookings" },
    { path: "/myturf", label: "My Turfs" },
    { path: "/", label: "Public Site" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/client" className="navbar-brand">
          <span className="brand-mark">🏟️</span>
          <span>TurfBook Owner</span>
        </Link>

        <ul className="navbar-links">
          {navItems.map((item) => (
            <li key={item.path} className={pathname === item.path ? "active" : ""}>
              <Link to={item.path}>{item.label}</Link>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          {user && (
            <div className="user-chip">
              <span className="user-avatar">
                {(user.username || "C")[0].toUpperCase()}
              </span>
              <div className="user-meta">
                <span className="user-name">{user.username || `Owner #${user.id}`}</span>
                <span className="user-role">Turf Owner</span>
              </div>
            </div>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
