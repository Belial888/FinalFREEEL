import { v4 as uuidv4 } from "uuid";
import {
  dbRun,
  dbGet,
  dbAll,
  getPaymentWithBooking,
  updateBookingPaymentStatus,
} from "../config/db.js";

// Generate unique ID
const generateId = (prefix) => `${prefix}-${uuidv4()}`;

// =====================================================
// PAYMENT CONTROLLER - Multi-table Operations
// =====================================================

// Create payment for a booking (links to booking + user)
export const createPayment = async (req, res) => {
  try {
    const { bookingId, userId, amount, paymentMethod } = req.body;

    // Validate required fields
    if (!bookingId || !userId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: bookingId, userId, amount, paymentMethod",
      });
    }

    // Verify booking exists
    const booking = await dbGet(`SELECT id, totalAmount, status FROM bookings WHERE id = ?`, [bookingId]);
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
      });
    }

    // Verify amount matches
    if (parseFloat(amount) !== parseFloat(booking.totalAmount)) {
      return res.status(400).json({
        success: false,
        error: `Payment amount must match booking total: ${booking.totalAmount}`,
      });
    }

    const paymentId = generateId("payment");
    const transactionRef = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Insert payment record
    await dbRun(
      `INSERT INTO payments (id, bookingId, userId, amount, paymentMethod, paymentStatus, transactionRef)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [paymentId, bookingId, userId, amount, paymentMethod, "Completed", transactionRef]
    );

    // Update booking status to Confirmed
    await updateBookingPaymentStatus(bookingId, "Confirmed", null, null);

    // Fetch complete payment with booking details
    const payment = await getPaymentWithBooking(paymentId);

    res.status(201).json({
      success: true,
      message: "Payment processed successfully",
      data: payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to process payment",
    });
  }
};

// Get all payments (admin view) with LEFT JOINs
export const getAllPayments = async (req, res) => {
  try {
    const sql = `
      SELECT 
        p.*,
        b.bookingDate,
        b.bookingTime,
        b.status as bookingStatus,
        b.totalAmount as bookingTotal,
        u.fullName as userFullName,
        u.email as userEmail
      FROM payments p
      LEFT JOIN bookings b ON p.bookingId = b.id
      LEFT JOIN users u ON p.userId = u.id
      ORDER BY p.createdAt DESC
    `;
    const payments = await dbAll(sql);

    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get all payments error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch payments",
    });
  }
};

// Get single payment by ID with full details
export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await getPaymentWithBooking(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: "Payment not found",
      });
    }

    res.json({
      success: true,
      data: payment,
    });
  } catch (error) {
    console.error("Get payment by ID error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch payment",
    });
  }
};

// Get user's payments
export const getUserPayments = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = `
      SELECT 
        p.*,
        b.bookingDate,
        b.bookingTime,
        b.status as bookingStatus,
        b.totalAmount as bookingTotal
      FROM payments p
      LEFT JOIN bookings b ON p.bookingId = b.id
      WHERE p.userId = ?
      ORDER BY p.createdAt DESC
    `;
    const payments = await dbAll(sql, [userId]);

    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get user payments error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch user payments",
    });
  }
};

// Get payments for a specific booking
export const getPaymentsByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const payments = await dbAll(
      `SELECT * FROM payments WHERE bookingId = ? ORDER BY createdAt DESC`,
      [bookingId]
    );

    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error("Get payments by booking error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch payments for booking",
    });
  }
};

// Update payment status (with booking status update)
export const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, bookingStatus } = req.body;

    // Get current payment to find bookingId
    const payment = await dbGet(`SELECT bookingId FROM payments WHERE id = ?`, [id]);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: "Payment not found",
      });
    }

    // Update both payment and booking status atomically
    await updateBookingPaymentStatus(
      payment.bookingId,
      bookingStatus || "Pending",
      id,
      paymentStatus
    );

    // Fetch updated payment
    const updatedPayment = await getPaymentWithBooking(id);

    res.json({
      success: true,
      message: "Payment status updated successfully",
      data: updatedPayment,
    });
  } catch (error) {
    console.error("Update payment status error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update payment status",
    });
  }
};

// Get payment statistics (aggregate queries)
export const getPaymentStats = async (req, res) => {
  try {
    // Total payments
    const totalResult = await dbGet(`SELECT COUNT(*) as count FROM payments`);
    
    // Payments by status
    const statusStats = await dbAll(`
      SELECT paymentStatus, COUNT(*) as count 
      FROM payments 
      GROUP BY paymentStatus
    `);
    
    // Total revenue
    const revenueResult = await dbGet(`
      SELECT SUM(amount) as total 
      FROM payments 
      WHERE paymentStatus = 'Completed'
    `);
    
    // Payments by method
    const methodStats = await dbAll(`
      SELECT paymentMethod, COUNT(*) as count, SUM(amount) as total
      FROM payments 
      WHERE paymentStatus = 'Completed'
      GROUP BY paymentMethod
    `);

    res.json({
      success: true,
      data: {
        totalPayments: totalResult?.count || 0,
        paymentsByStatus: statusStats,
        totalRevenue: revenueResult?.total || 0,
        paymentsByMethod: methodStats,
      },
    });
  } catch (error) {
    console.error("Get payment stats error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch payment statistics",
    });
  }
};

// Refund payment (update status to Refunded)
export const refundPayment = async (req, res) => {
  try {
    const { id } = req.params;

    // Get current payment
    const payment = await dbGet(`SELECT * FROM payments WHERE id = ?`, [id]);
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: "Payment not found",
      });
    }

    if (payment.paymentStatus !== "Completed") {
      return res.status(400).json({
        success: false,
        error: "Can only refund completed payments",
      });
    }

    // Update payment status to Refunded
    await updateBookingPaymentStatus(payment.bookingId, "Cancelled", id, "Refunded");

    // Fetch updated payment
    const updatedPayment = await getPaymentWithBooking(id);

    res.json({
      success: true,
      message: "Payment refunded successfully",
      data: updatedPayment,
    });
  } catch (error) {
    console.error("Refund payment error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to refund payment",
    });
  }
};