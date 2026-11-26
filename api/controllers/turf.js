import { pool } from "../utils/db.js";
import generateSlots from "../utils/slots.js";
import { createError } from "../utils/error.js";

const TURF_ALLOWED_FIELDS = [
  "name",
  "description",
  "address",
  "city",
  "hourly_rate",
  "open_time",
  "close_time",
  "images",
  "is_active",
];

function sanitizeTurfPayload(body) {
  const clean = {};
  for (const field of TURF_ALLOWED_FIELDS) {
    if (body[field] === undefined) continue;
    if (field === "hourly_rate") {
      clean[field] = Number(body[field]) || 0;
    } else if (field === "images") {
      if (Array.isArray(body.images)) {
        clean[field] = body.images.map((s) => String(s).trim()).filter(Boolean);
      } else if (typeof body.images === "string") {
        clean[field] = body.images
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } else if (field === "is_active") {
      clean[field] = Boolean(body.is_active);
    } else if (typeof body[field] === "string") {
      clean[field] = body[field].trim();
    } else {
      clean[field] = body[field];
    }
  }
  return clean;
}

export const getAvailability = async (req, res, next) => {
  const turfId = Number(req.params.id);
  const { date } = req.query;

  if (!date) {
    return next(createError(400, "Date is required"));
  }

  try {
    const turfRes = await pool.query(
      "SELECT open_time, close_time, is_active FROM turfs WHERE id = $1",
      [turfId]
    );

    if (turfRes.rows.length === 0) {
      return next(createError(404, "Turf not found"));
    }

    const { open_time, close_time } = turfRes.rows[0];

    const bookingRes = await pool.query(
      `SELECT start_time::time(0)::text AS start_time, end_time::time(0)::text AS end_time
       FROM bookings
       WHERE turf_id = $1
         AND booking_date = $2::date
         AND status = 'confirmed'`,
      [turfId, date]
    );

    const slots = generateSlots(open_time, close_time);

    const availability = slots.map((slot) => {
      const isBooked = bookingRes.rows.some(
        (b) => !(b.end_time <= slot.start_time || b.start_time >= slot.end_time)
      );

      return {
        ...slot,
        available: !isBooked,
      };
    });

    return res.json(availability);
  } catch (err) {
    next(err);
  }
};

export const createBooking = async (req, res, next) => {
  const { turf_id, booking_date, start_time, end_time } = req.body;
  const userId = req.user.id;

  if (!turf_id || !booking_date || !start_time || !end_time) {
    return next(createError(400, "Missing required booking fields"));
  }

  try {
    const turfResult = await pool.query(
      "SELECT id, name, is_active, hourly_rate FROM turfs WHERE id = $1",
      [Number(turf_id)]
    );

    if (turfResult.rowCount === 0) {
      return next(createError(404, "Turf not found"));
    }

    if (!turfResult.rows[0].is_active) {
      return next(createError(400, "This turf is currently unavailable for booking"));
    }

    const userResult = await pool.query(
      "SELECT id, username FROM users WHERE id = $1",
      [userId]
    );

    if (userResult.rowCount === 0) {
      return next(createError(404, "User account not found"));
    }

    const username = userResult.rows[0].username;
    const normalizedDate = String(booking_date).split("T")[0];

    const conflict = await pool.query(
      `SELECT 1 FROM bookings
       WHERE turf_id = $1
         AND booking_date = $2::date
         AND status = 'confirmed'
         AND NOT (end_time <= $3::time OR start_time >= $4::time)`,
      [Number(turf_id), normalizedDate, start_time, end_time]
    );

    if (conflict.rows.length > 0) {
      return next(createError(409, "Slot is already booked"));
    }

    const result = await pool.query(
      `INSERT INTO bookings (turf_id, user_id, username, booking_date, start_time, end_time, status, booking_type)
       VALUES ($1, $2, $3, $4::date, $5::time, $6::time, 'confirmed', 'online')
       RETURNING id, turf_id, user_id, username, TO_CHAR(booking_date, 'YYYY-MM-DD') AS booking_date,
                 start_time::time(0)::text AS start_time, end_time::time(0)::text AS end_time, status, booking_type, created_at`,
      [Number(turf_id), userId, username, normalizedDate, start_time, end_time]
    );

    return res.status(201).json({
      ...result.rows[0],
      turf_name: turfResult.rows[0].name,
      hourly_rate: turfResult.rows[0].hourly_rate,
    });
  } catch (err) {
    next(err);
  }
};

export const createOfflineBooking = async (req, res, next) => {
  const { turf_id, booking_date, start_time, end_time, customer_name } = req.body;
  const requesterId = req.user.id;

  if (!turf_id || !booking_date || !start_time || !end_time) {
    return next(createError(400, "Missing required fields"));
  }

  try {
    const turfRes = await pool.query(
      "SELECT id, name, client_id, hourly_rate FROM turfs WHERE id = $1",
      [Number(turf_id)]
    );

    if (turfRes.rowCount === 0) {
      return next(createError(404, "Turf not found"));
    }

    const turf = turfRes.rows[0];
    if (req.user.role_id !== 1 && turf.client_id !== requesterId) {
      return next(createError(403, "You can only create offline bookings for your own turfs"));
    }

    const clientRes = await pool.query(
      "SELECT username FROM clients WHERE id = $1",
      [turf.client_id]
    );
    const clientName = clientRes.rows[0]?.username || "Owner";
    const displayCustomer =
      customer_name && customer_name.trim()
        ? `${customer_name.trim()} (Walk-in)`
        : `Walk-in (${clientName})`;

    const normalizedDate = String(booking_date).split("T")[0];

    const conflict = await pool.query(
      `SELECT 1 FROM bookings
       WHERE turf_id = $1
         AND booking_date = $2::date
         AND status = 'confirmed'
         AND NOT (end_time <= $3::time OR start_time >= $4::time)`,
      [Number(turf_id), normalizedDate, start_time, end_time]
    );

    if (conflict.rows.length > 0) {
      return next(createError(409, "Slot is already booked"));
    }

    const result = await pool.query(
      `INSERT INTO bookings (turf_id, user_id, username, booking_date, start_time, end_time, status, booking_type)
       VALUES ($1, NULL, $2, $3::date, $4::time, $5::time, 'confirmed', 'offline')
       RETURNING id, turf_id, user_id, username, TO_CHAR(booking_date, 'YYYY-MM-DD') AS booking_date,
                 start_time::time(0)::text AS start_time, end_time::time(0)::text AS end_time, status, booking_type, created_at`,
      [Number(turf_id), displayCustomer, normalizedDate, start_time, end_time]
    );

    return res.status(201).json({
      ...result.rows[0],
      turf_name: turf.name,
      hourly_rate: turf.hourly_rate,
    });
  } catch (err) {
    next(err);
  }
};

export const createTurf = async (req, res, next) => {
  try {
    const clientId = req.user.role_id === 1 && req.body.client_id
      ? Number(req.body.client_id)
      : req.user.id;

    const clean = sanitizeTurfPayload(req.body);

    if (!clean.name || !clean.city) {
      return next(createError(400, "Turf name and city are required."));
    }

    const keys = Object.keys(clean);
    const values = Object.values(clean);
    keys.push("client_id");
    values.push(clientId);

    const columns = keys.join(", ");
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");

    const query = `
      INSERT INTO turfs (${columns})
      VALUES (${placeholders})
      RETURNING *
    `;

    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

export const updateTurf = async (req, res, next) => {
  try {
    const clean = sanitizeTurfPayload(req.body);
    const keys = Object.keys(clean);
    const values = Object.values(clean);

    if (keys.length === 0) {
      return next(createError(400, "No valid fields provided for update."));
    }

    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(", ");

    const query = `
      UPDATE turfs
      SET ${setClause}, updated_at = NOW()
      WHERE id = $${keys.length + 1}
      RETURNING *
    `;

    const result = await pool.query(query, [...values, Number(req.params.id)]);
    res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

export const deleteTurf = async (req, res, next) => {
  try {
    await pool.query("DELETE FROM turfs WHERE id = $1", [Number(req.params.id)]);
    res.status(200).json({ message: "Turf has been deleted." });
  } catch (err) {
    next(err);
  }
};

export const getTurf = async (req, res, next) => {
  try {
    const turfId = Number(req.params.id);
    if (Number.isNaN(turfId)) {
      return next(createError(400, "Invalid turf id"));
    }

    const result = await pool.query(
      `SELECT t.*, c.username AS owner_name
       FROM turfs t
       LEFT JOIN clients c ON c.id = t.client_id
       WHERE t.id = $1`,
      [turfId]
    );

    if (result.rowCount === 0) {
      return next(createError(404, "Turf not found"));
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

export const getTurfs = async (req, res, next) => {
  try {
    const { search, city, maxPrice, includeInactive } = req.query;

    const conditions = [];
    const values = [];

    if (includeInactive !== "true") {
      conditions.push("t.is_active = true");
    }

    if (search && search.trim()) {
      values.push(`%${search.trim()}%`);
      conditions.push(
        `(t.name ILIKE $${values.length} OR t.city ILIKE $${values.length} OR COALESCE(t.address, '') ILIKE $${values.length})`
      );
    }

    if (city && city.trim() && city !== "all") {
      values.push(city.trim());
      conditions.push(`LOWER(t.city) = LOWER($${values.length})`);
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      values.push(Number(maxPrice));
      conditions.push(`t.hourly_rate <= $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const query = `
      SELECT t.*, c.username AS owner_name
      FROM turfs t
      LEFT JOIN clients c ON c.id = t.client_id
      ${whereClause}
      ORDER BY t.rating DESC NULLS LAST, t.id DESC
    `;

    const result = await pool.query(query, values);
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
};

export const getTurfsByClient = async (req, res, next) => {
  try {
    const clientId = Number(req.params.clientId);
    const result = await pool.query(
      "SELECT * FROM turfs WHERE client_id = $1 ORDER BY id ASC",
      [clientId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const turfId = Number(req.params.turfId);
    const { date } = req.query;

    const filterDate = date && date !== "all" ? date : null;

    const result = await pool.query(
      `SELECT b.id, b.turf_id, b.user_id, b.username,
              TO_CHAR(b.booking_date, 'YYYY-MM-DD') AS booking_date,
              b.start_time::time(0)::text AS start_time,
              b.end_time::time(0)::text AS end_time,
              b.status, b.booking_type, b.created_at,
              t.name AS turf_name, t.city AS turf_city, t.hourly_rate
       FROM bookings b
       JOIN turfs t ON t.id = b.turf_id
       WHERE b.turf_id = $1
         AND ($2::date IS NULL OR b.booking_date = $2::date)
       ORDER BY b.booking_date DESC, b.start_time ASC`,
      [turfId, filterDate]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
};

export const getClientBookings = async (req, res, next) => {
  try {
    const clientId = Number(req.params.clientId);
    const { turfId, date, scope } = req.query;

    const conditions = ["t.client_id = $1"];
    const values = [clientId];

    if (turfId && turfId !== "all") {
      values.push(Number(turfId));
      conditions.push(`b.turf_id = $${values.length}`);
    }

    if (date && date !== "all") {
      values.push(date);
      conditions.push(`b.booking_date = $${values.length}::date`);
    } else if (scope === "upcoming") {
      conditions.push("b.booking_date >= CURRENT_DATE");
    } else if (scope === "today") {
      conditions.push("b.booking_date = CURRENT_DATE");
    }

    const query = `
      SELECT b.id, b.turf_id, b.user_id, b.username,
             TO_CHAR(b.booking_date, 'YYYY-MM-DD') AS booking_date,
             b.start_time::time(0)::text AS start_time,
             b.end_time::time(0)::text AS end_time,
             b.status, b.booking_type, b.created_at,
             t.name AS turf_name, t.city AS turf_city, t.hourly_rate
      FROM bookings b
      JOIN turfs t ON t.id = b.turf_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY b.booking_date DESC, b.start_time ASC
    `;

    const result = await pool.query(query, values);
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    const result = await pool.query(
      `SELECT b.id, b.turf_id, b.user_id, b.username,
              TO_CHAR(b.booking_date, 'YYYY-MM-DD') AS booking_date,
              b.start_time::time(0)::text AS start_time,
              b.end_time::time(0)::text AS end_time,
              b.status, b.booking_type, b.created_at,
              t.name AS turf_name, t.city AS turf_city, t.address AS turf_address,
              t.hourly_rate, t.images AS turf_images
       FROM bookings b
       JOIN turfs t ON t.id = b.turf_id
       WHERE b.user_id = $1
         AND COALESCE(b.booking_type, 'online') = 'online'
       ORDER BY b.booking_date DESC, b.start_time ASC`,
      [userId]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.bookingId);

    const existing = await pool.query(
      `SELECT b.*, t.client_id
       FROM bookings b
       JOIN turfs t ON t.id = b.turf_id
       WHERE b.id = $1`,
      [bookingId]
    );

    if (existing.rowCount === 0) {
      return next(createError(404, "Booking not found"));
    }

    const booking = existing.rows[0];
    const isAdmin = req.user.role_id === 1;
    const isOwner = req.user.role_id === 2 && booking.client_id === req.user.id;
    const isBookingUser =
      req.user.role_id === 3 &&
      booking.user_id === req.user.id &&
      booking.booking_type !== "offline";

    if (!isAdmin && !isOwner && !isBookingUser) {
      return next(createError(403, "You are not authorized to cancel this booking"));
    }

    const updated = await pool.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING id, turf_id, user_id, username,
                 TO_CHAR(booking_date, 'YYYY-MM-DD') AS booking_date,
                 start_time::time(0)::text AS start_time,
                 end_time::time(0)::text AS end_time,
                 status, booking_type`,
      [bookingId]
    );

    res.status(200).json(updated.rows[0]);
  } catch (err) {
    next(err);
  }
};
