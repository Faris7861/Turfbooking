import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendar, faClock, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import Navbar from "../../../components/user/navbar/Navbar";
import Footer from "../../../components/common/footer/Footer";
import useFetch from "../../../hooks/useFetch";
import {
  FALLBACK_TURF_IMAGE,
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  getLocalDateString,
  getStoredUser,
} from "../../../utils/format";
import "./myBookings.css";

const MyBookings = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const isPlayer = user?.role_id === 3;
  const [tab, setTab] = useState("all");
  const [actionMsg, setActionMsg] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const { data, loading, error, reFetch } = useFetch(
    isPlayer ? `/api/turfs/bookings/user/${user.id}` : null
  );

  const bookings = useMemo(() => (Array.isArray(data) ? data : []), [data]);
  const todayStr = getLocalDateString();

  const filteredBookings = useMemo(() => {
    if (tab === "upcoming") {
      return bookings.filter(
        (b) => b.status === "confirmed" && b.booking_date >= todayStr
      );
    }
    if (tab === "past") {
      return bookings.filter(
        (b) => b.status === "cancelled" || b.booking_date < todayStr
      );
    }
    return bookings;
  }, [bookings, tab, todayStr]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setActionMsg(null);
    try {
      await axios.patch(
        `/api/turfs/bookings/${bookingId}/cancel`,
        {},
        { withCredentials: true }
      );
      setActionMsg({ type: "success", text: "Booking cancelled successfully." });
      await reFetch();
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="page-shell">
      <Navbar />

      <main className="page-main">
        <div className="bookings-page-header">
          <div>
            <h1 className="bookings-title">My Bookings</h1>
            <p className="bookings-subtitle">
              Track your upcoming turf reservations and booking history.
            </p>
          </div>
          <Link to="/turfs" className="btn btn-primary btn-sm">
            + Book New Slot
          </Link>
        </div>

        {!isPlayer ? (
          <div className="empty-state">
            <h3>Sign in as a Player to view your bookings</h3>
            <p>
              {user
                ? "You are currently signed in with a non-player role."
                : "Log in to see all your upcoming and past turf slot reservations."}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/login", { state: { role_id: 3, from: "/bookings" } })}
            >
              Sign In as Player
            </button>
          </div>
        ) : (
          <>
            <div className="bookings-tabs">
              {[
                { key: "all", label: `All (${bookings.length})` },
                {
                  key: "upcoming",
                  label: `Upcoming (${
                    bookings.filter((b) => b.status === "confirmed" && b.booking_date >= todayStr)
                      .length
                  })`,
                },
                {
                  key: "past",
                  label: `Past / Cancelled (${
                    bookings.filter((b) => b.status === "cancelled" || b.booking_date < todayStr)
                      .length
                  })`,
                },
              ].map((t) => (
                <button
                  type="button"
                  key={t.key}
                  className={`tab-pill ${tab === t.key ? "active" : ""}`}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {actionMsg && (
              <div
                className={`alert ${
                  actionMsg.type === "success" ? "alert-success" : "alert-error"
                }`}
              >
                {actionMsg.text}
              </div>
            )}

            {loading && <p className="muted-msg">Loading your bookings...</p>}
            {error && <div className="alert alert-error">Failed to load bookings: {error}</div>}

            {!loading && !error && filteredBookings.length === 0 && (
              <div className="empty-state">
                <h3>No bookings found in this view</h3>
                <p>Explore nearby turfs and reserve your first 1-hour slot.</p>
                <Link to="/turfs" className="btn btn-primary">
                  Explore Turfs
                </Link>
              </div>
            )}

            <div className="user-bookings-list">
              {!loading &&
                filteredBookings.map((b) => {
                  const canCancel =
                    b.status === "confirmed" && b.booking_date >= todayStr;
                  return (
                    <article key={b.id} className="user-booking-card card">
                      <img
                        src={b.turf_images?.[0] || FALLBACK_TURF_IMAGE}
                        alt={b.turf_name}
                        className="ub-thumb"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_TURF_IMAGE;
                        }}
                      />

                      <div className="ub-details">
                        <div className="ub-top">
                          <Link to={`/turfs/${b.turf_id}`} className="ub-turf-name">
                            {b.turf_name}
                          </Link>
                          <span className={`badge badge-${b.status}`}>{b.status}</span>
                        </div>

                        <p className="ub-location">
                          <FontAwesomeIcon icon={faLocationDot} /> {b.turf_city}
                        </p>

                        <div className="ub-meta">
                          <span>
                            <FontAwesomeIcon icon={faCalendar} />{" "}
                            {formatDisplayDate(b.booking_date)}
                          </span>
                          <span>
                            <FontAwesomeIcon icon={faClock} />{" "}
                            {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                          </span>
                        </div>
                      </div>

                      <div className="ub-actions">
                        <div className="ub-price">{formatCurrency(b.hourly_rate)}</div>
                        <div className="ub-btn-group">
                          <Link
                            to={`/turfs/${b.turf_id}`}
                            className="btn btn-outline btn-sm"
                          >
                            View Turf
                          </Link>
                          {canCancel && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={cancellingId === b.id}
                              onClick={() => handleCancel(b.id)}
                            >
                              {cancellingId === b.id ? "Cancelling..." : "Cancel"}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MyBookings;
