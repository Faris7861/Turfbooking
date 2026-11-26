import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./viewBookings.css";
import "../../../pages/user/bookings/myBookings.css";
import "../../../pages/user/search/search.css";
import useFetch from "../../../hooks/useFetch";
import OfflineBooking from "../offlineBooking/OfflineBooking";
import {
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  getLocalDateString,
  getStoredUser,
} from "../../../utils/format";

const ViewBookings = () => {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const isClient = storedUser?.role_id === 2 || storedUser?.role_id === 1;
  const clientId = isClient ? storedUser?.id : null;

  const [selectedTurfId, setSelectedTurfId] = useState("all");
  const [scope, setScope] = useState("all");
  const [customDate, setCustomDate] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [actionMsg, setActionMsg] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const {
    data: turfData,
    loading: turfLoading,
    error: turfError,
  } = useFetch(clientId ? `/api/turfs/client/${clientId}` : null);

  const {
    data: bookingData,
    loading: bookingLoading,
    error: bookingError,
    reFetch: reFetchBookings,
  } = useFetch(clientId ? `/api/turfs/client/${clientId}/bookings` : null);

  const turfs = useMemo(() => (Array.isArray(turfData) ? turfData : []), [turfData]);
  const allBookings = useMemo(
    () => (Array.isArray(bookingData) ? bookingData : []),
    [bookingData]
  );

  const todayStr = getLocalDateString();

  const stats = useMemo(() => {
    const confirmed = allBookings.filter((b) => b.status === "confirmed");
    const todayConfirmed = confirmed.filter((b) => b.booking_date === todayStr);
    const upcomingConfirmed = confirmed.filter((b) => b.booking_date >= todayStr);
    const revenue = confirmed.reduce(
      (sum, b) => sum + Number(b.hourly_rate || 0),
      0
    );
    return {
      todayCount: todayConfirmed.length,
      upcomingCount: upcomingConfirmed.length,
      totalConfirmed: confirmed.length,
      revenue,
    };
  }, [allBookings, todayStr]);

  const filteredBookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (selectedTurfId !== "all" && Number(b.turf_id) !== Number(selectedTurfId)) {
        return false;
      }
      if (customDate) {
        return b.booking_date === customDate;
      }
      if (scope === "today") {
        return b.booking_date === todayStr;
      }
      if (scope === "upcoming") {
        return b.booking_date >= todayStr;
      }
      return true;
    });
  }, [allBookings, selectedTurfId, customDate, scope, todayStr]);

  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    setActionMsg(null);
    try {
      await axios.patch(
        `/api/turfs/bookings/${bookingId}/cancel`,
        {},
        { withCredentials: true }
      );
      setActionMsg({ type: "success", text: "Booking cancelled and slot freed." });
      await reFetchBookings();
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  if (!isClient) {
    return (
      <div className="empty-state">
        <h3>Sign in as a Turf Owner (Client)</h3>
        <p>Log in with your turf owner account to view bookings and manage your turfs.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate("/login", { state: { role_id: 2 } })}
        >
          Sign In as Turf Owner
        </button>
      </div>
    );
  }

  return (
    <div className="client-dashboard">
      {modalOpen && turfs.length > 0 && (
        <OfflineBooking
          turfs={turfs}
          initialTurfId={selectedTurfId !== "all" ? Number(selectedTurfId) : turfs[0].id}
          onBooked={reFetchBookings}
          onClose={() => setModalOpen(false)}
        />
      )}

      <div className="cd-header">
        <div>
          <h1 className="cd-title">Owner Dashboard</h1>
          <p className="cd-subtitle">
            Monitor incoming player bookings and record walk-in reservations across your turfs.
          </p>
        </div>

        <div className="cd-header-actions">
          <Link to="/myturf" className="btn btn-outline">
            Manage Turfs ({turfs.length})
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            disabled={turfs.length === 0}
            onClick={() => setModalOpen(true)}
          >
            + Add Walk-in Booking
          </button>
        </div>
      </div>

      {storedUser?.approved === false && (
        <div className="alert alert-info">
          Your owner account is pending admin verification. You can still view bookings and manage your turfs.
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card card">
          <span className="kpi-label">Today&apos;s Confirmed</span>
          <strong className="kpi-value">{stats.todayCount}</strong>
          <span className="kpi-sub">Slots scheduled for today</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Upcoming Slots</span>
          <strong className="kpi-value">{stats.upcomingCount}</strong>
          <span className="kpi-sub">Confirmed from today onward</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Confirmed Bookings</span>
          <strong className="kpi-value">{stats.totalConfirmed}</strong>
          <span className="kpi-sub">Across {turfs.length} listed turf(s)</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Estimated Revenue</span>
          <strong className="kpi-value">{formatCurrency(stats.revenue)}</strong>
          <span className="kpi-sub">From confirmed hourly slots</span>
        </div>
      </div>

      {turfs.length === 0 && !turfLoading && (
        <div className="empty-state">
          <h3>You haven&apos;t added a turf yet</h3>
          <p>Create your first turf listing so players can discover and book your slots.</p>
          <Link to="/myturf" className="btn btn-primary">
            + Create Your First Turf
          </Link>
        </div>
      )}

      {turfs.length > 0 && (
        <div className="card cd-panel">
          <div className="cd-filters">
            <div className="cd-scope-tabs">
              {[
                { key: "all", label: "All Bookings" },
                { key: "upcoming", label: "Upcoming" },
                { key: "today", label: "Today" },
              ].map((item) => (
                <button
                  type="button"
                  key={item.key}
                  className={`tab-pill ${!customDate && scope === item.key ? "active" : ""}`}
                  onClick={() => {
                    setCustomDate("");
                    setScope(item.key);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="cd-filter-inputs">
              <select
                className="filter-select"
                value={selectedTurfId}
                onChange={(e) => setSelectedTurfId(e.target.value)}
                aria-label="Filter by turf"
              >
                <option value="all">All My Turfs ({turfs.length})</option>
                {turfs.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.city})
                  </option>
                ))}
              </select>

              <input
                type="date"
                className="filter-select"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                aria-label="Filter by date"
              />

              {customDate && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setCustomDate("")}
                >
                  Clear Date
                </button>
              )}
            </div>
          </div>

          {actionMsg && (
            <div
              className={`alert ${
                actionMsg.type === "success" ? "alert-success" : "alert-error"
              }`}
              style={{ margin: "0 20px 16px" }}
            >
              {actionMsg.text}
            </div>
          )}

          {(turfLoading || bookingLoading) && (
            <p className="muted-msg" style={{ padding: "20px" }}>
              Loading bookings...
            </p>
          )}

          {(turfError || bookingError) && (
            <div className="alert alert-error" style={{ margin: "20px" }}>
              Failed to load data: {turfError || bookingError}
            </div>
          )}

          {!turfLoading && !bookingLoading && !bookingError && filteredBookings.length === 0 && (
            <div className="cd-empty-inline">
              <p>No bookings match the selected filters.</p>
            </div>
          )}

          {!bookingLoading && filteredBookings.length > 0 && (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Turf</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Customer</th>
                    <th>Source</th>
                    <th>Rate</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="td-strong">{b.turf_name}</td>
                      <td>{formatDisplayDate(b.booking_date)}</td>
                      <td>
                        {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                      </td>
                      <td>{b.username || "Walk-in Customer"}</td>
                      <td>
                        <span
                          className={`badge badge-${
                            b.booking_type === "offline" ? "offline" : "online"
                          }`}
                        >
                          {b.booking_type === "offline" ? "Walk-in" : "Online"}
                        </span>
                      </td>
                      <td>{formatCurrency(b.hourly_rate)}</td>
                      <td>
                        <span className={`badge badge-${b.status}`}>{b.status}</span>
                      </td>
                      <td>
                        {b.status === "confirmed" ? (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={cancellingId === b.id}
                            onClick={() => handleCancelBooking(b.id)}
                          >
                            {cancellingId === b.id ? "..." : "Cancel"}
                          </button>
                        ) : (
                          <span className="muted-dash">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ViewBookings;
