import { Link } from "react-router-dom";
import "./footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-content">
          <div className="footer-left">
            <h3 className="footer-brand">TurfBook</h3>
            <p className="footer-text">
              Discover nearby football turfs, check real-time slot availability, and manage venue bookings effortlessly.
            </p>
          </div>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/turfs">Explore Turfs</Link>
            <Link to="/bookings">My Bookings</Link>
            <Link to="/roles">Portal Login</Link>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} TurfBook. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
