import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import ClientNavbar from "../../../components/client/navbar/Navbar";
import Footer from "../../../components/common/footer/Footer";
import "../../../components/client/viewBookings/viewBookings.css";
import useFetch from "../../../hooks/useFetch";
import {
  FALLBACK_TURF_IMAGE,
  formatCurrency,
  formatTime12h,
  getStoredUser,
} from "../../../utils/format";
import "./myTurf.css";

const EMPTY_FORM = {
  name: "",
  city: "",
  address: "",
  hourly_rate: "1200",
  open_time: "06:00",
  close_time: "23:00",
  description: "",
  images: "",
  is_active: true,
};

const MyTurf = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const isClient = user?.role_id === 2 || user?.role_id === 1;
  const clientId = isClient ? user?.id : null;

  const { data, loading, error, reFetch } = useFetch(
    clientId ? `/api/turfs/client/${clientId}` : null
  );

  const turfs = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    setShowForm(true);
  };

  const openEditForm = (turf) => {
    setEditingId(turf.id);
    setForm({
      name: turf.name || "",
      city: turf.city || "",
      address: turf.address || "",
      hourly_rate: String(turf.hourly_rate ?? "1200"),
      open_time: (turf.open_time || "06:00:00").slice(0, 5),
      close_time: (turf.close_time || "23:00:00").slice(0, 5),
      description: turf.description || "",
      images: Array.isArray(turf.images) ? turf.images.join("\n") : "",
      is_active: turf.is_active !== false,
    });
    setFeedback(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!form.name.trim() || !form.city.trim()) {
      setFeedback({ type: "error", text: "Turf name and city are required." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        hourly_rate: Number(form.hourly_rate) || 0,
        open_time: `${form.open_time}:00`,
        close_time: `${form.close_time}:00`,
        images: form.images
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await axios.put(`/api/turfs/${editingId}`, payload, {
          withCredentials: true,
        });
        setFeedback({ type: "success", text: "Turf updated successfully." });
      } else {
        await axios.post("/api/turfs", payload, { withCredentials: true });
        setFeedback({ type: "success", text: "New turf added successfully." });
      }

      setShowForm(false);
      setEditingId(null);
      await reFetch();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to save turf.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (turf) => {
    setFeedback(null);
    try {
      await axios.put(
        `/api/turfs/${turf.id}`,
        { is_active: !turf.is_active },
        { withCredentials: true }
      );
      await reFetch();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to update turf status.",
      });
    }
  };

  const handleDelete = async (turfId) => {
    setFeedback(null);
    try {
      await axios.delete(`/api/turfs/${turfId}`, { withCredentials: true });
      setFeedback({ type: "success", text: "Turf deleted." });
      await reFetch();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to delete turf.",
      });
    }
  };

  return (
    <div className="page-shell">
      <ClientNavbar />

      <main className="page-main">
        {!isClient ? (
          <div className="empty-state">
            <h3>Sign in as a Turf Owner</h3>
            <p>Log in to add, edit, or manage your football turf listings.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/login", { state: { role_id: 2 } })}
            >
              Sign In as Turf Owner
            </button>
          </div>
        ) : (
          <>
            <div className="myturf-header">
              <div>
                <h1 className="cd-title">My Turfs</h1>
                <p className="cd-subtitle">
                  Create new venues, update hourly pricing, and manage operating hours.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={openCreateForm}>
                + Add New Turf
              </button>
            </div>

            {feedback && (
              <div
                className={`alert ${
                  feedback.type === "success" ? "alert-success" : "alert-error"
                }`}
              >
                {feedback.text}
              </div>
            )}

            {showForm && (
              <form className="card turf-form-card" onSubmit={handleSubmit}>
                <div className="turf-form-top">
                  <h2>{editingId ? "Edit Turf Details" : "Add a New Turf"}</h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>

                <div className="turf-form-grid">
                  <div className="form-group">
                    <label className="form-label">Turf Name *</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="e.g., Arena 7 Football Turf"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="e.g., Panamaram"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Street / Area Address</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="e.g., Main Road, Near Stadium"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Hourly Rate (₹)</label>
                    <input
                      className="form-input"
                      type="number"
                      min="0"
                      value={form.hourly_rate}
                      onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Open Time</label>
                    <input
                      className="form-input"
                      type="time"
                      value={form.open_time}
                      onChange={(e) => setForm({ ...form, open_time: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Close Time</label>
                    <input
                      className="form-input"
                      type="time"
                      value={form.close_time}
                      onChange={(e) => setForm({ ...form, close_time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 14 }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Mention pitch size (5v5 / 7v7), floodlights, parking, washrooms..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginTop: 14 }}>
                  <label className="form-label">Image URLs (one per line)</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="https://images.unsplash.com/..."
                    value={form.images}
                    onChange={(e) => setForm({ ...form, images: e.target.value })}
                  />
                </div>

                <div className="turf-form-actions">
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    Active and visible to players
                  </label>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? "Saving..." : editingId ? "Save Changes" : "Create Turf"}
                  </button>
                </div>
              </form>
            )}

            {loading && <p className="muted-msg">Loading your turfs...</p>}
            {error && <div className="alert alert-error">Failed to load turfs: {error}</div>}

            {!loading && !error && turfs.length === 0 && !showForm && (
              <div className="empty-state">
                <h3>No turfs listed yet</h3>
                <p>Click &ldquo;Add New Turf&rdquo; to publish your first pitch.</p>
                <button type="button" className="btn btn-primary" onClick={openCreateForm}>
                  + Add New Turf
                </button>
              </div>
            )}

            <div className="owner-turf-grid">
              {turfs.map((turf) => (
                <article key={turf.id} className="owner-turf-card card">
                  <img
                    src={turf.images?.[0] || FALLBACK_TURF_IMAGE}
                    alt={turf.name}
                    className="ot-img"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_TURF_IMAGE;
                    }}
                  />

                  <div className="ot-body">
                    <div className="ot-top">
                      <h3>{turf.name}</h3>
                      <span
                        className={`badge ${
                          turf.is_active ? "badge-active" : "badge-inactive"
                        }`}
                      >
                        {turf.is_active ? "Active" : "Paused"}
                      </span>
                    </div>

                    <p className="ot-meta">
                      {turf.city} • {formatCurrency(turf.hourly_rate)}/hr •{" "}
                      {formatTime12h(turf.open_time)} – {formatTime12h(turf.close_time)}
                    </p>

                    <p className="ot-desc">
                      {turf.description || "No description provided yet."}
                    </p>

                    <div className="ot-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditForm(turf)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleToggleActive(turf)}
                      >
                        {turf.is_active ? "Pause" : "Activate"}
                      </button>
                      <Link to={`/turfs/${turf.id}`} className="btn btn-outline btn-sm">
                        Preview
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(turf.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MyTurf;
