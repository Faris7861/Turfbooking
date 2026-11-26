import jwt from "jsonwebtoken";
import { createError } from "./error.js";
import { pool } from "./db.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token;

  if (!token) {
    return next(createError(401, "You are not authenticated!"));
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return next(createError(403, "Token is not valid!"));
    req.user = {
      ...user,
      id: Number(user.id),
      role_id: Number(user.role_id),
    };
    next();
  });
};

export const verifyUser = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err);
    const paramId = Number(req.params.id ?? req.params.userId);
    if (req.user.id === paramId || req.user.role_id === 1) {
      next();
    } else {
      return next(createError(403, "You are not authorized!"));
    }
  });
};

export const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err);
    if (req.user.role_id === 1) {
      next();
    } else {
      return next(createError(403, "Admin access required!"));
    }
  });
};

export const verifyClient = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err);
    const paramId = Number(req.params.id ?? req.params.clientId);
    if ((req.user.role_id === 2 && req.user.id === paramId) || req.user.role_id === 1) {
      next();
    } else {
      return next(createError(403, "You are not authorized!"));
    }
  });
};

export const verifyIfClient = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err);
    if (req.user.role_id === 2 || req.user.role_id === 1) {
      next();
    } else {
      return next(createError(403, "Only turf owners (clients) can perform this action"));
    }
  });
};

export const verifyRegularUser = (req, res, next) => {
  verifyToken(req, res, (err) => {
    if (err) return next(err);
    if (req.user.role_id === 3) {
      next();
    } else {
      return next(createError(403, "Only player/user accounts can perform this action"));
    }
  });
};

export const verifyTurfOwner = async (req, res, next) => {
  verifyToken(req, res, async (err) => {
    if (err) return next(err);
    try {
      const turfId = Number(req.params.id ?? req.params.turfId);

      const result = await pool.query("SELECT * FROM turfs WHERE id = $1", [turfId]);

      if (result.rowCount === 0) {
        return next(createError(404, "Turf not found"));
      }

      const turf = result.rows[0];

      if (req.user.role_id === 1 || (req.user.role_id === 2 && turf.client_id === req.user.id)) {
        req.turf = turf;
        next();
      } else {
        return next(createError(403, "You are not authorized to access or modify this turf"));
      }
    } catch (dbErr) {
      next(dbErr);
    }
  });
};
