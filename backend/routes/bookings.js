import express from "express";
import {
  createBooking,
  getAllBookings,
  getBookingById,
  getUserBookings,
  updateBookingStatus,
  cancelBooking,
  getBookingStats,
} from "../controllers/bookingController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// =====================================================
// BOOKING ROUTES - Complex Transaction Routes
// =====================================================

// Create a new booking (with services) - requires authentication
router.post("/", verifyToken, createBooking);

// Get all bookings (admin only)
router.get("/", verifyToken, isAdmin, getAllBookings);

// Get booking statistics (admin only)
router.get("/stats", verifyToken, isAdmin, getBookingStats);

// Get user's bookings
router.get("/user/:userId", verifyToken, getUserBookings);

// Get single booking by ID
router.get("/:id", verifyToken, getBookingById);

// Update booking status
router.put("/:id/status", verifyToken, updateBookingStatus);

// Cancel/delete booking
router.delete("/:id", verifyToken, cancelBooking);

export default router;