import { v4 as uuidv4 } from "uuid";
import {
  dbRun,
  dbGet,
  dbAll,
  dbTransaction,
  getBookingWithServices,
  getUserBookingsWithServices,
  updateBookingPaymentStatus,
  deleteBookingCascade,
} from "../config/db.js";

// Generate unique ID
const generateId = (prefix) => `${prefix}-${uuidv4()}`;

// =====================================================
// BOOKING CONTROLLER - Complex Transactions
// =====================================================

// Create a new booking with services (multi-table transaction)
export const createBooking = async (req, res) => {
  try {
    const { userId, fullName, email, phone, bookingDate, bookingTime, services, notes } = req.body;

    // Validate required fields
    if (!userId || !fullName || !email || !phone || !bookingDate || !bookingTime || !services || !services.length) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: userId, fullName, email, phone, bookingDate, bookingTime, and at least one service",
      });
    }

    const bookingId = generateId("booking");
    const totalAmount = services.reduce((sum, s) => sum + (s.price * (s.quantity || 1)), 0);

    // Build transaction operations for multi-table insert
    const operations = [
      // 1. Insert into bookings table
      {
        sql: `INSERT INTO bookings (id, userId, fullName, email, phone, bookingDate, bookingTime, totalAmount, notes, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params: [bookingId, userId, fullName, email, phone, bookingDate, bookingTime, totalAmount, notes || null, "Pending"],
      },
      // 2-4. Insert each service into booking_services junction table
      ...services.map((service) => ({
        sql: `INSERT INTO booking_services (id, bookingId, serviceId, serviceName, price, quantity, subtotal)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        params: [
          generateId("bs"),
          bookingId,
          service.serviceId,
          service.serviceName,
          service.price,
          service.quantity || 1,
          service.price * (service.quantity || 1),
        ],
      })),
    ];

    // Execute transaction - inserts into bookings + multiple booking_services
    await dbTransaction(operations);

    // Fetch the complete booking with services
    const booking = await getBookingWithServices(bookingId);

    res.status(201).json({
      success: true,
      message: "Booking created successfully with services",
      data: booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create booking",
    });
  }
};

// Get all bookings (admin view) with JOINs
export const getAllBookings = async (req, res) => {
  try {
    const sql = `
      SELECT 
        b.*,
        u.fullName as userFullName,
        u.email as userEmail,
        u.disabilityType
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      ORDER BY b.createdAt DESC
    `;
    const bookings = await dbAll(sql);

    // Attach services to each booking
    for (let booking of bookings) {
      const services = await dbAll(
        `SELECT * FROM booking_services WHERE bookingId = ?`,
        [booking.id]
      );
      booking.services = services;
    }

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error("Get all bookings error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch bookings",
    });
  }
};

// Get single booking by ID with full details (INNER JOIN)
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await getBookingWithServices(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Get booking by ID error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch booking",
    });
  }
};

// Get user's bookings (with services)
export const getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await getUserBookingsWithServices(userId);

    res.json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch user bookings",
    });
  }
};

// Update booking status (with optional payment status update)
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentId, paymentStatus } = req.body;

    // Check if booking exists
    const existing = await dbGet(`SELECT id FROM bookings WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
      });
    }

    // Use transaction to update both booking and payment status atomically
    await updateBookingPaymentStatus(id, status, paymentId, paymentStatus);

    // Fetch updated booking
    const booking = await getBookingWithServices(id);

    res.json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update booking status",
    });
  }
};

// Cancel booking (cascade delete)
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if booking exists
    const existing = await dbGet(`SELECT id FROM bookings WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: "Booking not found",
      });
    }

    // Delete cascade removes booking + all related payments + booking_services
    await deleteBookingCascade(id);

    res.json({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to cancel booking",
    });
  }
};

// Get booking statistics (aggregate queries)
export const getBookingStats = async (req, res) => {
  try {
    // Total bookings
    const totalResult = await dbGet(`SELECT COUNT(*) as count FROM bookings`);
    
    // Bookings by status
    const statusStats = await dbAll(`
      SELECT status, COUNT(*) as count 
      FROM bookings 
      GROUP BY status
    `);
    
    // Total revenue
    const revenueResult = await dbGet(`
      SELECT SUM(totalAmount) as total 
      FROM bookings 
      WHERE status = 'Confirmed'
    `);
    
    // Recent bookings
    const recentBookings = await dbAll(`
      SELECT b.*, u.fullName as userFullName
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      ORDER BY b.createdAt DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        totalBookings: totalResult?.count || 0,
        bookingsByStatus: statusStats,
        totalRevenue: revenueResult?.total || 0,
        recentBookings,
      },
    });
  } catch (error) {
    console.error("Get booking stats error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch booking statistics",
    });
  }
};