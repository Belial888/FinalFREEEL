import express from "express";
import {
  createRequest,
  getUserRequests,
  getAllRequests,
  updateRequest,
  deleteRequest,
  updateStatus,
  getStatistics,
} from "../controllers/requestController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Protected routes (require authentication)
router.post("/", verifyToken, createRequest);
router.get("/my-requests", verifyToken, getUserRequests);
router.put("/:id", verifyToken, updateRequest);
router.delete("/:id", verifyToken, deleteRequest);

// Admin routes
router.get("/", verifyToken, getAllRequests);
router.put("/:id/status", verifyToken, updateStatus);
router.get("/admin/statistics", verifyToken, getStatistics);

export default router;
