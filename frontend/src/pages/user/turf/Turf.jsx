import "./turf.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleArrowLeft,
  faCircleArrowRight,
  faCircleXmark,
  faLocationDot,
  faClock,
  faStar,
  faUserTie,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../../../components/user/navbar/Navbar";
import Footer from "../../../components/common/footer/Footer";
import SlotModal from "../../../components/user/slotModal/SlotModal";
import useFetch from "../../../hooks/useFetch";
import {
  FALLBACK_TURF_IMAGE,
  formatCurrency,
  formatTime12h,
  getStoredUser,
} from "../../../utils/format";

const Turf = () => {
  const { id } = useParams();
  const user = getStoredUser();

  const [slideNumber, setSlideNumber] = useState(0);
  const [sliderOpen, setSliderOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, loading, error } = useFetch(`/api/turfs/${id}`);

  const photos =
    Array.isArray(data?.images) && data.images.length > 0
      ? data.images
      : [FALLBACK_TURF_IMAGE];

  const handleOpenSlider = (i) => {
    setSlideNumber(i);
    setSliderOpen(true);
  };

  const handleMove = (direction) => {
    const lastIndex = photos.length - 1;
    setSlideNumber((prev) =>
      direction === "l"
        ? prev === 0
          ? lastIndex
          : prev - 1
        : prev === lastIndex
        ? 0
        : prev + 1
    );
  };

  return (
    <div className="page-shell">
      <Navbar />

      {sliderOpen && photos.length > 0 && (
        <div className="slider" onClick={() => setSliderOpen(false)}>
          <FontAwesomeIcon
            icon={faCircleXmark}
            className="slider-close"
            onClick={() => setSliderOpen(false)}
          />
          <FontAwesomeIcon
            icon={faCircleArrowLeft}
            className="slider-arrow"
            onClick={(e) => {
              e.stopPropagation();
              handleMove("l");
            }}
          />
          <div className="slider-wrapper" onClick={(e) => e.stopPropagation()}>
            <img
              src={photos[slideNumber]}
              alt={data?.name || "Turf"}
              className="slider-img"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_TURF_IMAGE;
              }}
            />
          </div>
          <FontAwesomeIcon
            icon={faCircleArrowRight}
            className="slider-arrow"
            onClick={(e) => {
              e.stopPropagation();
              handleMove("r");
            }}
          />
        </div>
      )}

      {modalOpen && data?.id && (
        <SlotModal
          turf={data}
          user={user}
          onClose={() => setModalOpen(false)}
        />
      )}

      <main className="page-main">
        <Link to="/turfs" className="back-link">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to all turfs
        </Link>

        {loading && <p className="muted-msg">Loading turf details...</p>}
        {error && <div className="alert alert-error">Failed to load turf: {error}</div>}

        {!loading && !error && data?.id && (
          <div className="turf-detail-wrapper">
            <div className="turf-hero-bar">
              <div>
                <div className="turf-badges">
                  <span className="badge badge-confirmed">
                    {data.is_active ? "Available for Booking" : "Currently Unavailable"}
                  </span>
                  <span className="turf-rating-pill">
                    <FontAwesomeIcon icon={faStar} />{" "}
                    {data.rating ? Number(data.rating).toFixed(1) : "New Venue"}
                  </span>
                </div>
                <h1 className="turf-title">{data.name}</h1>
                <div className="turf-meta-line">
                  <span>
                    <FontAwesomeIcon icon={faLocationDot} />{" "}
                    {data.address ? `${data.address}, ${data.city}` : data.city}
                  </span>
                  <span>
                    <FontAwesomeIcon icon={faClock} />{" "}
                    {formatTime12h(data.open_time)} – {formatTime12h(data.close_time)}
                  </span>
                  {data.owner_name && (
                    <span>
                      <FontAwesomeIcon icon={faUserTie} /> Managed by {data.owner_name}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!data.is_active}
                onClick={() => setModalOpen(true)}
              >
                Check Availability & Book
              </button>
            </div>

            <div className="turf-gallery">
              {photos.slice(0, 6).map((img, i) => (
                <div
                  className={`turf-img-card ${i === 0 ? "turf-img-lead" : ""}`}
                  key={i}
                  onClick={() => handleOpenSlider(i)}
                >
                  <img
                    src={img}
                    alt={`${data.name} view ${i + 1}`}
                    className="turf-img"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_TURF_IMAGE;
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="turf-details-grid">
              <div className="card turf-about-card">
                <h2>About this venue</h2>
                <p className="turf-desc">
                  {data.description ||
                    "Premium artificial football turf designed for 5-a-side and 7-a-side matches with floodlights, drinking water, and parking."}
                </p>

                <div className="turf-facts">
                  <div className="fact-item">
                    <span className="fact-label">City</span>
                    <span className="fact-value">{data.city || "—"}</span>
                  </div>
                  <div className="fact-item">
                    <span className="fact-label">Opening Hours</span>
                    <span className="fact-value">
                      {formatTime12h(data.open_time)} – {formatTime12h(data.close_time)}
                    </span>
                  </div>
                  <div className="fact-item">
                    <span className="fact-label">Slot Duration</span>
                    <span className="fact-value">60 Minutes</span>
                  </div>
                </div>
              </div>

              <aside className="card turf-booking-card">
                <span className="booking-card-label">Hourly Rate</span>
                <div className="booking-card-price">
                  <strong>{formatCurrency(data.hourly_rate)}</strong>
                  <span>/ 1 hour</span>
                </div>
                <p className="booking-card-note">
                  Instant confirmation. Select your date and preferred 1-hour slot.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  disabled={!data.is_active}
                  onClick={() => setModalOpen(true)}
                >
                  {data.is_active ? "Reserve a Slot Now" : "Booking Paused"}
                </button>
              </aside>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Turf;
