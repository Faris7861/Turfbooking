import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot, faStar, faClock } from "@fortawesome/free-solid-svg-icons";
import useFetch from "../../../hooks/useFetch";
import {
  FALLBACK_TURF_IMAGE,
  formatCurrency,
  formatTime12h,
} from "../../../utils/format";
import "./recentTurfs.css";

const RecentTurfs = () => {
  const navigate = useNavigate();
  const { data, loading, error } = useFetch("/api/turfs");
  const turfs = Array.isArray(data) ? data : [];

  return (
    <section className="turfs-section">
      <div className="section-header">
        <div>
          <h2 className="turfs-title">Popular Turfs</h2>
          <p className="turfs-subtitle">
            Top-rated football grounds ready for immediate booking
          </p>
        </div>
        <Link to="/turfs" className="btn btn-outline btn-sm">
          View All Turfs →
        </Link>
      </div>

      {loading && <p className="muted-msg">Loading turfs...</p>}
      {error && <div className="alert alert-error">Error loading turfs: {error}</div>}

      {!loading && !error && turfs.length === 0 && (
        <div className="empty-state">
          <h3>No active turfs available yet</h3>
          <p>Check back soon or contact a turf owner to list a venue.</p>
        </div>
      )}

      {!loading && turfs.length > 0 && (
        <div className="turfs-grid">
          {turfs.map((turf) => (
            <article
              key={turf.id}
              className="turf-card"
              onClick={() => navigate(`/turfs/${turf.id}`)}
            >
              <div className="turf-image-wrap">
                <img
                  src={turf.images?.[0] || FALLBACK_TURF_IMAGE}
                  alt={turf.name}
                  className="turf-image"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_TURF_IMAGE;
                  }}
                />
                <span className="turf-price-pill">
                  {formatCurrency(turf.hourly_rate)}/hr
                </span>
              </div>

              <div className="turf-info">
                <div className="turf-card-top">
                  <h3 className="turf-name">{turf.name}</h3>
                  <span className="turf-rating">
                    <FontAwesomeIcon icon={faStar} />{" "}
                    {turf.rating ? Number(turf.rating).toFixed(1) : "New"}
                  </span>
                </div>

                <p className="turf-location">
                  <FontAwesomeIcon icon={faLocationDot} /> {turf.city || "City TBA"}
                </p>

                <div className="turf-card-footer">
                  <span className="turf-hours">
                    <FontAwesomeIcon icon={faClock} />{" "}
                    {formatTime12h(turf.open_time)} – {formatTime12h(turf.close_time)}
                  </span>
                  <span className="turf-book-link">Book Slot →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentTurfs;
