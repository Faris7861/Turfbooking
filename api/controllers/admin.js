import { pool } from "../utils/db.js";
import { createError } from "../utils/error.js";

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [usersRes, clientsRes, turfsRes, bookingsRes] = await Promise.all([
      pool.query(
        `SELECT u.id, u.username, u.email, u.phone, u.created_at,
                COUNT(b.id)::int AS booking_count
         FROM users u
         LEFT JOIN bookings b ON b.user_id = u.id AND COALESCE(b.booking_type, 'online') = 'online'
         GROUP BY u.id
         ORDER BY u.id DESC`
      ),
      pool.query(
        `SELECT c.id, c.username, c.email, c.approved, c.approved_at, c.created_at,
                COUNT(t.id)::int AS turf_count
         FROM clients c
         LEFT JOIN turfs t ON t.client_id = c.id
         GROUP BY c.id
         ORDER BY c.id DESC`
      ),
      pool.query(
        `SELECT t.*, c.username AS owner_name,
                COUNT(b.id) FILTER (WHERE b.status = 'confirmed')::int AS confirmed_bookings
         FROM turfs t
         LEFT JOIN clients c ON c.id = t.client_id
         LEFT JOIN bookings b ON b.turf_id = t.id
         GROUP BY t.id, c.username
         ORDER BY t.id DESC`
      ),
      pool.query(
        `SELECT b.id, b.turf_id, b.user_id, b.username,
                TO_CHAR(b.booking_date, 'YYYY-MM-DD') AS booking_date,
                b.start_time::time(0)::text AS start_time,
                b.end_time::time(0)::text AS end_time,
                b.status, b.booking_type, b.created_at,
                t.name AS turf_name, t.city AS turf_city, t.hourly_rate,
                c.username AS owner_name
         FROM bookings b
         JOIN turfs t ON t.id = b.turf_id
         LEFT JOIN clients c ON c.id = t.client_id
         ORDER BY b.booking_date DESC, b.start_time DESC
         LIMIT 100`
      ),
    ]);

    const confirmedBookings = bookingsRes.rows.filter((b) => b.status === "confirmed");
    const totalRevenue = confirmedBookings.reduce(
      (sum, b) => sum + Number(b.hourly_rate || 0),
      0
    );

    res.status(200).json({
      stats: {
        totalUsers: usersRes.rowCount,
        totalClients: clientsRes.rowCount,
        approvedClients: clientsRes.rows.filter((c) => c.approved).length,
        totalTurfs: turfsRes.rowCount,
        activeTurfs: turfsRes.rows.filter((t) => t.is_active).length,
        totalBookings: bookingsRes.rowCount,
        confirmedBookings: confirmedBookings.length,
        totalRevenue,
      },
      users: usersRes.rows,
      clients: clientsRes.rows,
      turfs: turfsRes.rows,
      bookings: bookingsRes.rows,
    });
  } catch (err) {
    next(err);
  }
};

export const toggleClientApproval = async (req, res, next) => {
  try {
    const clientId = Number(req.params.id);
    const existing = await pool.query("SELECT id, approved FROM clients WHERE id = $1", [
      clientId,
    ]);

    if (existing.rowCount === 0) {
      return next(createError(404, "Client not found"));
    }

    const nextApproved =
      typeof req.body.approved === "boolean"
        ? req.body.approved
        : !existing.rows[0].approved;

    const result = await pool.query(
      `UPDATE clients
       SET approved = $1,
           approved_at = CASE WHEN $1 THEN NOW() ELSE NULL END
       WHERE id = $2
       RETURNING id, username, email, role_id, approved, approved_at, created_at`,
      [nextApproved, clientId]
    );

    res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

export const toggleTurfStatus = async (req, res, next) => {
  try {
    const turfId = Number(req.params.id);
    const existing = await pool.query("SELECT id, is_active FROM turfs WHERE id = $1", [
      turfId,
    ]);

    if (existing.rowCount === 0) {
      return next(createError(404, "Turf not found"));
    }

    const nextActive =
      typeof req.body.is_active === "boolean"
        ? req.body.is_active
        : !existing.rows[0].is_active;

    const result = await pool.query(
      `UPDATE turfs
       SET is_active = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [nextActive, turfId]
    );

    res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

export const deleteClientByAdmin = async (req, res, next) => {
  try {
    const clientId = Number(req.params.id);
    await pool.query("DELETE FROM turfs WHERE client_id = $1", [clientId]);
    const deleted = await pool.query("DELETE FROM clients WHERE id = $1 RETURNING id", [
      clientId,
    ]);
    if (deleted.rowCount === 0) {
      return next(createError(404, "Client not found"));
    }
    res.status(200).json({ message: "Client and their turfs deleted." });
  } catch (err) {
    next(err);
  }
};

export const deleteUserByAdmin = async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const deleted = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [userId]);
    if (deleted.rowCount === 0) {
      return next(createError(404, "User not found"));
    }
    res.status(200).json({ message: "User deleted." });
  } catch (err) {
    next(err);
  }
};
