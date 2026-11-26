import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Footer from "../../../components/common/footer/Footer";
import "../../../components/user/navbar/navbar.css";
import "../../../components/client/viewBookings/viewBookings.css";
import "../../../pages/user/bookings/myBookings.css";
import useFetch from "../../../hooks/useFetch";
import {
  clearStoredUser,
  formatCurrency,
  formatDisplayDate,
  formatTime12h,
  getStoredUser,
} from "../../../utils/format";
import "./adminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const isAdmin = user?.role_id === 1;
  const [activeTab, setActiveTab] = useState("bookings");
  const [actionMsg, setActionMsg] = useState(null);

  const { data, loading, error, reFetch } = useFetch(
    isAdmin ? "/api/admin/dashboard" : null
  );

  const handleLogout = async () => {
    try {
      await axios.post("/api/auth/logout", {}, { withCredentials: true });
    } catch {
      // ignore
    }
    clearStoredUser();
    navigate("/login", { state: { role_id: 1 } });
  };

  const runAction = async (fn, successText) => {
    setActionMsg(null);
    try {
      await fn();
      setActionMsg({ type: "success", text: successText });
      await reFetch();
    } catch (err) {
      setActionMsg({
        type: "error",
        text: err.response?.data?.message || "Action failed.",
      });
    }
  };

  const stats = data?.stats || {};
  const bookings = Array.isArray(data?.bookings) ? data.bookings : [];
  const clients = Array.isArray(data?.clients) ? data.clients : [];
  const turfs = Array.isArray(data?.turfs) ? data.turfs : [];
  const users = Array.isArray(data?.users) ? data.users : [];

  return (
    <div className="page-shell">
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/admin" className="navbar-brand">
            <span className="brand-mark">🛡️</span>
            <span>TurfBook Admin</span>
          </Link>

          <ul className="navbar-links">
            <li className="active">
              <Link to="/admin">Dashboard</Link>
            </li>
            <li>
              <Link to="/">Public Site</Link>
            </li>
          </ul>

          <div className="navbar-actions">
            {user && (
              <div className="user-chip">
                <span className="user-avatar">
                  {(user.username || "A")[0].toUpperCase()}
                </span>
                <div className="user-meta">
                  <span className="user-name">{user.username || "Admin"}</span>
                  <span className="user-role">Administrator</span>
                </div>
              </div>
            )}
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="page-main">
        {!isAdmin ? (
          <div className="empty-state">
            <h3>Administrator access required</h3>
            <p>Sign in with an Admin account to manage turf owners, users, and bookings.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/login", { state: { role_id: 1 } })}
            >
              Sign In as Admin
            </button>
          </div>
        ) : (
          <div className="admin-dashboard">
            <div className="cd-header">
              <div>
                <h1 className="cd-title">Platform Administration</h1>
                <p className="cd-subtitle">
                  Approve turf owners, monitor bookings, and oversee active venues.
                </p>
              </div>
            </div>

            <div className="kpi-grid">
              <div className="kpi-card card">
                <span className="kpi-label">Registered Players</span>
                <strong className="kpi-value">{stats.totalUsers ?? 0}</strong>
                <span className="kpi-sub">User accounts</span>
              </div>
              <div className="kpi-card card">
                <span className="kpi-label">Turf Owners</span>
                <strong className="kpi-value">{stats.totalClients ?? 0}</strong>
                <span className="kpi-sub">{stats.approvedClients ?? 0} verified</span>
              </div>
              <div className="kpi-card card">
                <span className="kpi-label">Listed Turfs</span>
                <strong className="kpi-value">{stats.totalTurfs ?? 0}</strong>
                <span className="kpi-sub">{stats.activeTurfs ?? 0} active</span>
              </div>
              <div className="kpi-card card">
                <span className="kpi-label">Confirmed Revenue</span>
                <strong className="kpi-value">{formatCurrency(stats.totalRevenue ?? 0)}</strong>
                <span className="kpi-sub">{stats.confirmedBookings ?? 0} confirmed slots</span>
              </div>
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

            {loading && <p className="muted-msg">Loading admin overview...</p>}
            {error && <div className="alert alert-error">Failed to load admin data: {error}</div>}

            {!loading && !error && (
              <div className="card cd-panel">
                <div className="admin-tabs-bar">
                  {[
                    { key: "bookings", label: `Bookings (${bookings.length})` },
                    { key: "clients", label: `Turf Owners (${clients.length})` },
                    { key: "turfs", label: `Turfs (${turfs.length})` },
                    { key: "users", label: `Players (${users.length})` },
                  ].map((tab) => (
                    <button
                      type="button"
                      key={tab.key}
                      className={`tab-pill ${activeTab === tab.key ? "active" : ""}`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === "bookings" && (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Turf</th>
                          <th>Owner</th>
                          <th>Date</th>
                          <th>Slot</th>
                          <th>Customer</th>
                          <th>Source</th>
                          <th>Rate</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b) => (
                          <tr key={b.id}>
                            <td className="td-strong">{b.turf_name}</td>
                            <td>{b.owner_name || "—"}</td>
                            <td>{formatDisplayDate(b.booking_date)}</td>
                            <td>
                              {formatTime12h(b.start_time)} – {formatTime12h(b.end_time)}
                            </td>
                            <td>{b.username || "Walk-in"}</td>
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
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        axios.patch(
                                          `/api/turfs/bookings/${b.id}/cancel`,
                                          {},
                                          { withCredentials: true }
                                        ),
                                      "Booking cancelled."
                                    )
                                  }
                                >
                                  Cancel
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

                {activeTab === "clients" && (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Turfs Owned</th>
                          <th>Verification</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clients.map((c) => (
                          <tr key={c.id}>
                            <td className="td-strong">{c.username}</td>
                            <td>{c.email}</td>
                            <td>{c.turf_count}</td>
                            <td>
                              <span
                                className={`badge ${
                                  c.approved ? "badge-approved" : "badge-pending"
                                }`}
                              >
                                {c.approved ? "Verified" : "Pending"}
                              </span>
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        axios.patch(
                                          `/api/admin/clients/${c.id}/approve`,
                                          { approved: !c.approved },
                                          { withCredentials: true }
                                        ),
                                      c.approved
                                        ? "Owner verification revoked."
                                        : "Owner approved!"
                                    )
                                  }
                                >
                                  {c.approved ? "Revoke" : "Approve"}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        axios.delete(`/api/admin/clients/${c.id}`, {
                                          withCredentials: true,
                                        }),
                                      "Owner removed."
                                    )
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === "turfs" && (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Turf Name</th>
                          <th>City</th>
                          <th>Owner</th>
                          <th>Rate</th>
                          <th>Confirmed Bookings</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {turfs.map((t) => (
                          <tr key={t.id}>
                            <td className="td-strong">{t.name}</td>
                            <td>{t.city}</td>
                            <td>{t.owner_name || "—"}</td>
                            <td>{formatCurrency(t.hourly_rate)}</td>
                            <td>{t.confirmed_bookings}</td>
                            <td>
                              <span
                                className={`badge ${
                                  t.is_active ? "badge-active" : "badge-inactive"
                                }`}
                              >
                                {t.is_active ? "Active" : "Paused"}
                              </span>
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        axios.patch(
                                          `/api/admin/turfs/${t.id}/status`,
                                          { is_active: !t.is_active },
                                          { withCredentials: true }
                                        ),
                                      t.is_active ? "Turf paused." : "Turf activated."
                                    )
                                  }
                                >
                                  {t.is_active ? "Pause" : "Activate"}
                                </button>
                                <Link
                                  to={`/turfs/${t.id}`}
                                  className="btn btn-outline btn-sm"
                                >
                                  View
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === "users" && (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>Email</th>
                          <th>Bookings</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td className="td-strong">{u.username}</td>
                            <td>{u.email}</td>
                            <td>{u.booking_count}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      axios.delete(`/api/admin/users/${u.id}`, {
                                        withCredentials: true,
                                      }),
                                    "Player account deleted."
                                  )
                                }
                              >
                                Delete
                              </button>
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
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
