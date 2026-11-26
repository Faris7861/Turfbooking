import express from "express";
import { verifyAdmin } from "../utils/verifyToken.js";
import {
  deleteClientByAdmin,
  deleteUserByAdmin,
  getAdminDashboard,
  toggleClientApproval,
  toggleTurfStatus,
} from "../controllers/admin.js";

const router = express.Router();

router.use(verifyAdmin);

router.get("/dashboard", getAdminDashboard);
router.patch("/clients/:id/approve", toggleClientApproval);
router.patch("/turfs/:id/status", toggleTurfStatus);
router.delete("/clients/:id", deleteClientByAdmin);
router.delete("/users/:id", deleteUserByAdmin);

export default router;
