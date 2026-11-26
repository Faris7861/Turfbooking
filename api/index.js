import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import { connect } from "./utils/db.js";
import authRoute from "./routes/auth.js";
import usersRoute from "./routes/users.js";
import clientRoute from "./routes/clients.js";
import turfRoute from "./routes/turfs.js";
import adminRoute from "./routes/admin.js";

dotenv.config();
const app = express();

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoute);
app.use("/api/users", usersRoute);
app.use("/api/clients", clientRoute);
app.use("/api/turfs", turfRoute);
app.use("/api/admin", adminRoute);

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, status: 404, message: "API route not found" });
});

app.use((err, req, res, next) => {
  const errorStatus = err.status || 500;
  const errorMessage = err.message || "Something went wrong!";
  return res.status(errorStatus).json({
    success: false,
    status: errorStatus,
    message: errorMessage,
  });
});

app.listen(8800, () => {
  connect();
  console.log("Server running on http://localhost:8800");
});
