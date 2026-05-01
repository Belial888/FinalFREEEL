import express from "express";
import {
  getSummaryReport,
  getTransactionHistory,
  getUserActivityLog,
  getChartData,
  exportReportCSV,
  exportReportJSON,
} from "../controllers/reportController.js";
import { verifyToken, isAdmin } from "../middleware/auth.js";

const router = express.Router();

// =====================================================
// REPORT ROUTES - Reporting and Data Visualization
// =====================================================

// Summary report (dashboard overview) - admin only
router.get("/summary", verifyToken, isAdmin, getSummaryReport);

// Transaction history report - admin only
router.get("/transactions", verifyToken, isAdmin, getTransactionHistory);

// User activity log - admin only
router.get("/activity", verifyToken, isAdmin, getUserActivityLog);

// Chart data for visualization - admin only
router.get("/charts", verifyToken, isAdmin, getChartData);

// Export reports
router.get("/export/csv", verifyToken, isAdmin, exportReportCSV);
router.get("/export/json", verifyToken, isAdmin, exportReportJSON);

export default router;