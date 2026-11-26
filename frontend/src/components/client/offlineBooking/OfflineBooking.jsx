import { useState } from "react";
import "./offlineBooking.css";
import useFetch from "../../../hooks/useFetch";
import usePost from "../../../hooks/usePost";
import {
  formatDisplayDate,
  formatTime12h,
  getLocalDateString,
  getNext7Days,
} from "../../../utils/format";

const OfflineBooking = ({ turfs = [], initialTurfId, onBooked, onClose }) => {
  const days = getNext7Days();
  const [selectedTurfId, setSelectedTurfId] = useState(
    initialTurfId || turfs[0]?.id || ""
  );
  const [selectedDay, setSelectedDay] = useState(days[0].date);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const {
    data: slots,
    loading,
    error,
    reFetch,
  } = useFetch(
    selectedTurfId
      ? `/api/turfs/${selectedTurfId}/availability?date=${selectedDay}`
      : null
  );

  const {
    execute: postBooking,
    loading: bookingLoading,
    error: bookingError,
    setError: setBookingError,
  } = usePost("/api/turfs/bookings/offline");

  const currentHour = new Date().getHours();
  const todayStr = getLocalDateString();

  const handleBook = async () => {
    if (!selectedSlot || !selectedTurfId) return;
    setSuccessMsg("");

    const payload = {
      turf_id: Number(selectedTurfId),
      booking_date: selectedDay,
      start_time: selectedSlot.start_time,
      end_time: selectedSlot.end_time,
      customer_name: customerName.trim(),
    };

    const res = await postBooking(payload);
    if (!res) return;

    setSuccessMsg(
      `Walk-in slot booked for ${formatDisplayDate(selectedDay)} (${formatTime12h(
        selectedSlot.start_time
      )} – ${formatTime12h(selectedSlot.end_time)}).`
    );
    setSelectedSlot(null);
    setCustomerName("");
    await reFetch();
    if (onBooked) await onBooked();
  };

  return (
    <div className="slot-backdrop" onClick={onClose}>
      <div className="slot-modal" onClick={(e) => e.stopPropagation()}>
        <div className="slot-header">
          <div>
            <h3>Record Walk-in / Offline Booking</h3>
            <p className="slot-sub">
              Block a slot immediately for a phone or walk-in customer.
            </p>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="offline-controls">
          <div className="offline-field">
            <label htmlFor="offline-turf">Turf</label>
            <select
              id="offline-turf"
              className="form-input"
              value={selectedTurfId}
              onChange={(e) => {
                setSelectedTurfId(Number(e.target.value));
                setSelectedSlot(null);
                setSuccessMsg("");
                setBookingError(null);
              }}
            >
              {turfs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.city})
                </option>
              ))}
            </select>
          </div>

          <div className="offline-field">
            <label htmlFor="offline-customer">Customer Name (optional)</label>
            <input
              id="offline-customer"
              type="text"
              className="form-input"
              placeholder="e.g., Rahul / 98765..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
        </div>

        <div className="day-row">
          {days.map((d) => (
            <button
              type="button"
              key={d.date}
              className={`day-item ${selectedDay === d.date ? "active" : ""}`}
              onClick={() => {
                setSelectedDay(d.date);
                setSelectedSlot(null);
                setSuccessMsg("");
                setBookingError(null);
              }}
            >
              <span className="day-name">{d.day}</span>
              <span className="day-date">
                {d.dateNum} {d.monthShort}
              </span>
            </button>
          ))}
        </div>

        {successMsg && (
          <div className="slot-alert-box">
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              {successMsg}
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
          <div className="slot-summary">
            {selectedSlot ? (
              <>
                <strong>
                  {formatTime12h(selectedSlot.start_time)} –{" "}
                  {formatTime12h(selectedSlot.end_time)}
                </strong>
                <span>{formatDisplayDate(selectedDay)}</span>
              </>
            ) : (
              <span>Select an available slot to reserve</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedSlot || bookingLoading}
            onClick={handleBook}
          >
            {bookingLoading ? "Booking..." : "Confirm Walk-in Slot"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfflineBooking;
