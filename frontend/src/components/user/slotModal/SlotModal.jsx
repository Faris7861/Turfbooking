import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./slotModal.css";
import useFetch from "../../../hooks/useFetch";
import usePost from "../../../hooks/usePost";
import {
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  getLocalDateString,
  getNext7Days,
} from "../../../utils/format";

const SlotModal = ({ turf, user, onClose }) => {
  const navigate = useNavigate();
  const days = getNext7Days();
  const [selectedDay, setSelectedDay] = useState(days[0].date);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const {
    data: slots,
    loading,
    error,
    reFetch,
  } = useFetch(turf?.id ? `/api/turfs/${turf.id}/availability?date=${selectedDay}` : null);

  const {
    execute: postBooking,
    loading: bookingLoading,
    error: bookingError,
    setError: setBookingError,
  } = usePost("/api/turfs/bookings");

  const currentHour = new Date().getHours();
  const todayStr = getLocalDateString();
  const isPlayer = user?.role_id === 3;

  const handleDayChange = (date) => {
    setSelectedDay(date);
    setSelectedSlot(null);
    setConfirmedBooking(null);
    setBookingError(null);
  };

  const handleBook = async () => {
    if (!selectedSlot || !isPlayer) return;

    const payload = {
      turf_id: Number(turf.id),
      booking_date: selectedDay,
      start_time: selectedSlot.start_time,
      end_time: selectedSlot.end_time,
    };

    const res = await postBooking(payload);
    if (!res) return;

    setConfirmedBooking(res);
    setSelectedSlot(null);
    await reFetch();
  };

  return (
    <div className="slot-backdrop" onClick={onClose}>
      <div className="slot-modal" onClick={(e) => e.stopPropagation()}>
        <div className="slot-header">
          <div>
            <h3>Select Date & Time Slot</h3>
            <p className="slot-sub">
              {turf?.name} • {formatCurrency(turf?.hourly_rate)}/hr
            </p>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="day-row">
          {days.map((d) => (
            <button
              type="button"
              key={d.date}
              className={`day-item ${selectedDay === d.date ? "active" : ""}`}
              onClick={() => handleDayChange(d.date)}
            >
              <span className="day-name">{d.day}</span>
              <span className="day-date">
                {d.dateNum} {d.monthShort}
              </span>
            </button>
          ))}
        </div>

        {confirmedBooking && (
          <div className="slot-alert-box">
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              <strong>Booking confirmed!</strong> Reserved for{" "}
              {formatDisplayDate(confirmedBooking.booking_date)} (
              {formatTime12h(confirmedBooking.start_time)} –{" "}
              {formatTime12h(confirmedBooking.end_time)}).{" "}
              <button
                type="button"
                className="inline-link-btn"
                onClick={() => {
                  onClose();
                  navigate("/bookings");
                }}
              >
                View My Bookings →
              </button>
            </div>
          </div>
        )}

        {bookingError && (
          <div className="slot-alert-box">
            <div className="alert alert-error" style={{ marginBottom: 0 }}>
              {bookingError}
            </div>
          </div>
        )}

        <div className="slot-legend">
          <span>
            <i className="legend-dot available" /> Available
          </span>
          <span>
            <i className="legend-dot selected" /> Selected
          </span>
          <span>
            <i className="legend-dot booked" /> Booked / Past
          </span>
        </div>

        <div className="time-grid">
          {loading && <p className="muted-msg">Loading slots...</p>}
          {error && <div className="alert alert-error">Error loading slots: {error}</div>}

          {!loading &&
            Array.isArray(slots) &&
            slots.map((slot, i) => {
              const isToday = selectedDay === todayStr;
              const slotHour = Number.parseInt(slot.start_time.split(":")[0], 10);
              const isPast = isToday && slotHour <= currentHour;

              const blocked = !slot.available || isPast;
              const selected = selectedSlot?.start_time === slot.start_time;

              return (
                <button
                  type="button"
                  key={i}
                  disabled={blocked}
                  className={`time-item ${selected ? "selected" : ""} ${
                    blocked ? "blocked" : ""
                  }`}
                  onClick={() => !blocked && setSelectedSlot(slot)}
                >
                  <span>{formatTime12h(slot.start_time)}</span>
                  <small>to {formatTime12h(slot.end_time)}</small>
                </button>
              );
            })}
        </div>

        <div className="slot-footer">
          {isPlayer ? (
            <>
              <div className="slot-summary">
                {selectedSlot ? (
                  <>
                    <strong>
                      {formatTime12h(selectedSlot.start_time)} –{" "}
                      {formatTime12h(selectedSlot.end_time)}
                    </strong>
                    <span>
                      {formatDisplayDate(selectedDay)} • {formatCurrency(turf?.hourly_rate)}
                    </span>
                  </>
                ) : (
                  <span>Pick an available slot above</span>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!selectedSlot || bookingLoading}
                onClick={handleBook}
              >
                {bookingLoading ? "Confirming..." : "Confirm Booking"}
              </button>
            </>
          ) : (
            <div className="slot-auth-prompt">
              <span>
                {user
                  ? "Switch to a Player account to book slots online."
                  : "Sign in as a Player to book this slot."}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  navigate("/login", {
                    state: { role_id: 3, from: `/turfs/${turf?.id}` },
                  })
                }
              >
                Sign In as Player
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlotModal;
