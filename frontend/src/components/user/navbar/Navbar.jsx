import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./navbar.css";
import { clearStoredUser, getRoleLabel, getStoredUser } from "../../../utils/format";

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
    } catch {
      // ignore network error on logout
    }
    clearStoredUser();
    navigate("/roles");
  };

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/turfs", label: "Explore Turfs" },
  ];

  if (user?.role_id === 3) {
    navItems.push({ path: "/bookings", label: "My Bookings" });
  } else if (user?.role_id === 2) {
    navItems.push({ path: "/client", label: "Owner Dashboard" });
  } else if (user?.role_id === 1) {
    navItems.push({ path: "/admin", label: "Admin Panel" });
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-mark">⚽</span>
          <span>TurfBook</span>
        </Link>

        <ul className="navbar-links">
          {navItems.map((item) => (
            <li
              key={item.path}
              className={pathname === item.path ? "active" : ""}
            >
              <Link to={item.path}>{item.label}</Link>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          {user ? (
            <>
              <div className="user-chip">
                <span className="user-avatar">
                  {(user.username || "U")[0].toUpperCase()}
                </span>
                <div className="user-meta">
                  <span className="user-name">{user.username || `User #${user.id}`}</span>
                  <span className="user-role">{getRoleLabel(user.role_id)}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/roles" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
