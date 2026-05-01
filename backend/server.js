import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { initializeDatabase } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import requestRoutes from "./routes/requests.js";
import serviceRoutes from "./routes/services.js";
import bookingRoutes from "./routes/bookings.js";
import paymentRoutes from "./routes/payments.js";
import reportRoutes from "./routes/reports.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database
initializeDatabase();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reports", reportRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "API is running", timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   - POST   /api/auth/register`);
  console.log(`   - POST   /api/auth/login`);
  console.log(`   - POST   /api/auth/logout`);
  console.log(`   - GET    /api/requests`);
  console.log(`   - POST   /api/requests`);
  console.log(`   - PUT    /api/requests/:id`);
  console.log(`   - DELETE /api/requests/:id`);
  console.log(`   ─────────────────────────────────`);
  console.log(`   📋 Complex Transactions:`);
  console.log(`   - POST   /api/bookings`);
  console.log(`   - GET    /api/bookings`);
  console.log(`   - GET    /api/bookings/stats`);
  console.log(`   - GET    /api/bookings/user/:userId`);
  console.log(`   - GET    /api/bookings/:id`);
  console.log(`   - PUT    /api/bookings/:id/status`);
  console.log(`   - DELETE /api/bookings/:id`);
  console.log(`   - POST   /api/payments`);
  console.log(`   - GET    /api/payments`);
  console.log(`   - GET    /api/payments/stats`);
  console.log(`   - GET    /api/payments/user/:userId`);
  console.log(`   - GET    /api/payments/booking/:bookingId`);
  console.log(`   - GET    /api/payments/:id`);
  console.log(`   - PUT    /api/payments/:id/status`);
  console.log(`   - PUT    /api/payments/:id/refund`);
  console.log(`   ─────────────────────────────────`);
  console.log(`   📊 Reporting & Visualization:`);
  console.log(`   - GET    /api/reports/summary`);
  console.log(`   - GET    /api/reports/transactions`);
  console.log(`   - GET    /api/reports/activity`);
  console.log(`   - GET    /api/reports/charts`);
  console.log(`   - GET    /api/reports/export/csv`);
  console.log(`   - GET    /api/reports/export/json`);
});
