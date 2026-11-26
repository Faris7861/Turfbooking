import express from "express";
import {
  verifyClient,
  verifyIfClient,
  verifyRegularUser,
  verifyToken,
  verifyTurfOwner,
  verifyUser,
} from "../utils/verifyToken.js";
import {
  cancelBooking,
  createBooking,
  createOfflineBooking,
  createTurf,
  deleteTurf,
  getAvailability,
  getBookings,
  getClientBookings,
  getTurf,
  getTurfs,
  getTurfsByClient,
  getUserBookings,
  updateTurf,
} from "../controllers/turf.js";

const router = express.Router();

// Client & user booking queries (must come before /:id)
router.get("/client/:clientId/bookings", verifyClient, getClientBookings);
router.get("/client/:clientId", verifyClient, getTurfsByClient);
router.get("/bookings/user/:userId", verifyUser, getUserBookings);
router.get("/bookings/:turfId", verifyTurfOwner, getBookings);
router.post("/bookings", verifyRegularUser, createBooking);
router.post("/bookings/offline", verifyIfClient, createOfflineBooking);
router.patch("/bookings/:bookingId/cancel", verifyToken, cancelBooking);

// Turf CRUD & public search
router.post("/", verifyIfClient, createTurf);
router.put("/:id", verifyTurfOwner, updateTurf);
router.delete("/:id", verifyTurfOwner, deleteTurf);
router.get("/:id/availability", getAvailability);
router.get("/:id", getTurf);
router.get("/", getTurfs);

export default router;
