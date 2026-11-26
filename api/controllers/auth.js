import { pool } from "../utils/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { createError } from "../utils/error.js";

dotenv.config();

const getTableByRole = (roleId) => {
  switch (Number(roleId)) {
    case 1:
      return { table: "admins", role_id: 1 };
    case 2:
      return { table: "clients", role_id: 2 };
    case 3:
    default:
      return { table: "users", role_id: 3 };
  }
};

export const register = async (req, res, next) => {
  try {
    const username = req.body.username?.trim();
    const email = req.body.email?.trim();
    const password = req.body.password;
    const { table, role_id } = getTableByRole(req.body.role_id);

    if (!username || !email || !password) {
      return next(createError(400, "Username, email, and password are required."));
    }

    if (password.length < 4) {
      return next(createError(400, "Password must be at least 4 characters."));
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    const result = await pool.query(
      `INSERT INTO ${table} (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email, role_id`,
      [username, email, hash]
    );

    res.status(201).json({
      message: `${table.slice(0, -1)} has been created.`,
      user: { ...result.rows[0], role_id },
    });
  } catch (err) {
    if (err.code === "23505") {
      return next(createError(400, "Username or email already exists."));
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const username = req.body.username?.trim();
    const password = req.body.password;
    const { table, role_id } = getTableByRole(req.body.role_id);

    if (!username || !password) {
      return next(createError(400, "Username and password are required."));
    }

    const result = await pool.query(
      `SELECT * FROM ${table} WHERE username = $1`,
      [username]
    );

    if (result.rows.length === 0) {
      return next(createError(404, `No ${table.slice(0, -1)} account found with that username.`));
    }

    const user = result.rows[0];
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return next(createError(400, "Incorrect username or password."));
    }

    const token = jwt.sign(
      { id: user.id, role_id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: pwd, ...otherDetails } = user;

    res
      .cookie("access_token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json({ ...otherDetails, role_id });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res) => {
  res
    .clearCookie("access_token", { httpOnly: true, sameSite: "lax" })
    .status(200)
    .json({ message: "Logged out successfully" });
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const { table, role_id } = getTableByRole(req.user.role_id);
    const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [req.user.id]);
    if (result.rowCount === 0) {
      return next(createError(404, "Account not found."));
    }
    const { password: pwd, ...otherDetails } = result.rows[0];
    res.status(200).json({ ...otherDetails, role_id });
  } catch (err) {
    next(err);
  }
};
