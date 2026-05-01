import express from "express";
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  getUserPayments,
  getPaymentsByBooking,
  updatePaymentStatus,
  getPaymentStats,
  refundPayment,
} from "../controllers/paymentController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// =====================================================
// PAYMENT ROUTES - Multi-table Operation Routes
// =====================================================

// Create payment for a booking - requires authentication
router.post("/", verifyToken, createPayment);

// Get all payments (admin only)
router.get("/", verifyToken, isAdmin, getAllPayments);

// Get payment statistics (admin only)
router.get("/stats", verifyToken, isAdmin, getPaymentStats);

// Get user's payments
router.get("/user/:userId", verifyToken, getUserPayments);

// Get payments for a specific booking
router.get("/booking/:bookingId", verifyToken, getPaymentsByBooking);

// Get single payment by ID
router.get("/:id", verifyToken, getPaymentById);

// Update payment status
router.put("/:id/status", verifyToken, updatePaymentStatus);

// Refund payment
router.put("/:id/refund", verifyToken, isAdmin, refundPayment);

export default router;