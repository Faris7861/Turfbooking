import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faCalendarCheck, faBolt } from "@fortawesome/free-solid-svg-icons";
import "./header.css";

const Header = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchText.trim();
    navigate(trimmed ? `/turfs?search=${encodeURIComponent(trimmed)}` : "/turfs");
  };

  return (
    <header className="hero-header">
      <div className="hero-inner">
        <span className="hero-eyebrow">
          <FontAwesomeIcon icon={faBolt} /> Instant Hourly Slot Booking
        </span>
        <h1 className="hero-title">
          Find and Book Premium Football Turfs Near You
        </h1>
        <p className="hero-subtitle">
          Browse verified pitches, compare hourly rates, check live slot availability, and lock in your match in seconds.
        </p>

        <form className="hero-search-bar" onSubmit={handleSubmit}>
          <div className="hero-input-wrap">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="hero-search-icon" />
            <input
              type="text"
              placeholder="Search by turf name or city "
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search Turfs
          </button>
        </form>

        <div className="hero-highlights">
          <span>
            <FontAwesomeIcon icon={faCalendarCheck} /> Real-time availability
          </span>
          <span>• Transparent hourly pricing</span>
          <span>• Easy booking management</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
