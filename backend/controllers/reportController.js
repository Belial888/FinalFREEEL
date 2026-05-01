import {
  dbGet,
  dbAll,
} from "../config/db.js";

// =====================================================
// REPORT CONTROLLER - Reporting and Data Visualization
// =====================================================

// Get dashboard summary report
export const getSummaryReport = async (req, res) => {
  try {
    // User statistics
    const totalUsers = await dbGet(`SELECT COUNT(*) as count FROM users`);
    const adminUsers = await dbGet(`SELECT COUNT(*) as count FROM users WHERE role = 'admin'`);
    const regularUsers = await dbGet(`SELECT COUNT(*) as count FROM users WHERE role = 'user'`);
    
    // Request statistics
    const totalRequests = await dbGet(`SELECT COUNT(*) as count FROM requests`);
    const pendingRequests = await dbGet(`SELECT COUNT(*) as count FROM requests WHERE status = 'Pending'`);
    const approvedRequests = await dbGet(`SELECT COUNT(*) as count FROM requests WHERE status = 'Approved'`);
    const rejectedRequests = await dbGet(`SELECT COUNT(*) as count FROM requests WHERE status = 'Rejected'`);
    
    // Service statistics
    const totalServices = await dbGet(`SELECT COUNT(*) as count FROM services`);
    
    // Booking statistics (from complex transactions)
    const totalBookings = await dbGet(`SELECT COUNT(*) as count FROM bookings`);
    const pendingBookings = await dbGet(`SELECT COUNT(*) as count FROM bookings WHERE status = 'Pending'`);
    const confirmedBookings = await dbGet(`SELECT COUNT(*) as count FROM bookings WHERE status = 'Confirmed'`);
    const cancelledBookings = await dbGet(`SELECT COUNT(*) as count FROM bookings WHERE status = 'Cancelled'`);
    
    // Revenue statistics
    const totalRevenue = await dbGet(`
      SELECT COALESCE(SUM(amount), 0) as total 
      FROM payments 
      WHERE paymentStatus = 'Completed'
    `);
    
    const bookingRevenue = await dbGet(`
      SELECT COALESCE(SUM(totalAmount), 0) as total 
      FROM bookings 
      WHERE status = 'Confirmed'
    `);

    res.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        users: {
          total: totalUsers?.count || 0,
          admins: adminUsers?.count || 0,
          regular: regularUsers?.count || 0,
        },
        requests: {
          total: totalRequests?.count || 0,
          pending: pendingRequests?.count || 0,
          approved: approvedRequests?.count || 0,
          rejected: rejectedRequests?.count || 0,
        },
        services: {
          total: totalServices?.count || 0,
        },
        bookings: {
          total: totalBookings?.count || 0,
          pending: pendingBookings?.count || 0,
          confirmed: confirmedBookings?.count || 0,
          cancelled: cancelledBookings?.count || 0,
        },
        revenue: {
          payments: totalRevenue?.total || 0,
          bookings: bookingRevenue?.total || 0,
          combined: (totalRevenue?.total || 0) + (bookingRevenue?.total || 0),
        },
      },
    });
  } catch (error) {
    console.error("Summary report error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate summary report",
    });
  }
};

// Get transaction history report
export const getTransactionHistory = async (req, res) => {
  try {
    const { startDate, endDate, type, limit = 100 } = req.query;
    
    let transactions = [];
    
    // Get requests as transactions
    let requestSql = `
      SELECT 
        id, 'request' as type, subject as description, status,
        createdAt as transactionDate, updatedAt
      FROM requests
      WHERE 1=1
    `;
    const requestParams = [];
    
    if (startDate) {
      requestSql += ` AND createdAt >= ?`;
      requestParams.push(startDate);
    }
    if (endDate) {
      requestSql += ` AND createdAt <= ?`;
      requestParams.push(endDate);
    }
    requestSql += ` ORDER BY createdAt DESC LIMIT ?`;
    requestParams.push(parseInt(limit));
    
    const requests = await dbAll(requestSql, requestParams);
    transactions.push(...requests);
    
    // Get bookings as transactions
    let bookingSql = `
      SELECT 
        id, 'booking' as type, 
        fullName || ' - ' || bookingDate as description, 
        status, totalAmount as amount,
        createdAt as transactionDate, updatedAt
      FROM bookings
      WHERE 1=1
    `;
    const bookingParams = [];
    
    if (startDate) {
      bookingSql += ` AND createdAt >= ?`;
      bookingParams.push(startDate);
    }
    if (endDate) {
      bookingSql += ` AND createdAt <= ?`;
      bookingParams.push(endDate);
    }
    bookingSql += ` ORDER BY createdAt DESC LIMIT ?`;
    bookingParams.push(parseInt(limit));
    
    const bookings = await dbAll(bookingSql, bookingParams);
    transactions.push(...bookings);
    
    // Get payments as transactions
    let paymentSql = `
      SELECT 
        id, 'payment' as type, 
        'Payment for booking: ' || bookingId as description, 
        paymentStatus as status, amount,
        createdAt as transactionDate
      FROM payments
      WHERE 1=1
    `;
    const paymentParams = [];
    
    if (startDate) {
      paymentSql += ` AND createdAt >= ?`;
      paymentParams.push(startDate);
    }
    if (endDate) {
      paymentSql += ` AND createdAt <= ?`;
      paymentParams.push(endDate);
    }
    paymentSql += ` ORDER BY createdAt DESC LIMIT ?`;
    paymentParams.push(parseInt(limit));
    
    const payments = await dbAll(paymentSql, paymentParams);
    transactions.push(...payments);
    
    // Sort all transactions by date
    transactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
    
    // Filter by type if specified
    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }
    
    // Limit results
    transactions = transactions.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        filters: { startDate, endDate, type, limit },
        total: transactions.length,
        transactions,
      },
    });
  } catch (error) {
    console.error("Transaction history error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate transaction history",
    });
  }
};

// Get user activity log report
export const getUserActivityLog = async (req, res) => {
  try {
    const { userId, days = 30, limit = 100 } = req.query;
    
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - parseInt(days));
    
    let activities = [];
    
    // Get user request activities
    let requestSql = `
      SELECT 
        r.id, r.userId, u.fullName,
        'request' as activityType, r.subject as description,
        r.status, r.createdAt
      FROM requests r
      LEFT JOIN users u ON r.userId = u.id
      WHERE r.createdAt >= ?
    `;
    const requestParams = [sinceDate.toISOString()];
    
    if (userId) {
      requestSql += ` AND r.userId = ?`;
      requestParams.push(userId);
    }
    requestSql += ` ORDER BY r.createdAt DESC LIMIT ?`;
    requestParams.push(parseInt(limit));
    
    const requests = await dbAll(requestSql, requestParams);
    activities.push(...requests.map(r => ({
      ...r,
      activityType: 'Created Request'
    })));
    
    // Get user booking activities
    let bookingSql = `
      SELECT 
        b.id, b.userId, u.fullName,
        'booking' as activityType, 
        b.fullName || ' - ' || b.bookingDate as description,
        b.status, b.createdAt
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      WHERE b.createdAt >= ?
    `;
    const bookingParams = [sinceDate.toISOString()];
    
    if (userId) {
      bookingSql += ` AND b.userId = ?`;
      bookingParams.push(userId);
    }
    bookingSql += ` ORDER BY b.createdAt DESC LIMIT ?`;
    bookingParams.push(parseInt(limit));
    
    const bookings = await dbAll(bookingSql, bookingParams);
    activities.push(...bookings.map(b => ({
      ...b,
      activityType: 'Created Booking'
    })));
    
    // Get user payment activities
    let paymentSql = `
      SELECT 
        p.id, p.userId, u.fullName,
        'payment' as activityType,
        'Payment: $' || p.amount as description,
        p.paymentStatus as status, p.createdAt
      FROM payments p
      LEFT JOIN users u ON p.userId = u.id
      WHERE p.createdAt >= ?
    `;
    const paymentParams = [sinceDate.toISOString()];
    
    if (userId) {
      paymentSql += ` AND p.userId = ?`;
      paymentParams.push(userId);
    }
    paymentSql += ` ORDER BY p.createdAt DESC LIMIT ?`;
    paymentParams.push(parseInt(limit));
    
    const payments = await dbAll(paymentSql, paymentParams);
    activities.push(...payments.map(p => ({
      ...p,
      activityType: 'Made Payment'
    })));
    
    // Sort by date
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    activities = activities.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        period: { days: parseInt(days), since: sinceDate.toISOString() },
        userId,
        total: activities.length,
        activities,
      },
    });
  } catch (error) {
    console.error("User activity log error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate user activity log",
    });
  }
};

// Get chart data for visualization
export const getChartData = async (req, res) => {
  try {
    const { chartType = 'all' } = req.query;
    
    const chartData = {};
    
    // Requests by status (pie/doughnut chart)
    if (chartType === 'all' || chartType === 'requestsByStatus') {
      const requestsByStatus = await dbAll(`
        SELECT status, COUNT(*) as count 
        FROM requests 
        GROUP BY status
      `);
      chartData.requestsByStatus = {
        labels: requestsByStatus.map(r => r.status),
        data: requestsByStatus.map(r => r.count),
      };
    }
    
    // Bookings by status (pie/doughnut chart)
    if (chartType === 'all' || chartType === 'bookingsByStatus') {
      const bookingsByStatus = await dbAll(`
        SELECT status, COUNT(*) as count 
        FROM bookings 
        GROUP BY status
      `);
      chartData.bookingsByStatus = {
        labels: bookingsByStatus.map(b => b.status),
        data: bookingsByStatus.map(b => b.count),
      };
    }
    
    // Monthly requests trend (line chart)
    if (chartType === 'all' || chartType === 'requestsTrend') {
      const requestsTrend = await dbAll(`
        SELECT 
          strftime('%Y-%m', createdAt) as month,
          COUNT(*) as count
        FROM requests
        WHERE createdAt >= date('now', '-12 months')
        GROUP BY strftime('%Y-%m', createdAt)
        ORDER BY month
      `);
      chartData.requestsTrend = {
        labels: requestsTrend.map(r => r.month),
        data: requestsTrend.map(r => r.count),
      };
    }
    
    // Monthly bookings trend (line chart)
    if (chartType === 'all' || chartType === 'bookingsTrend') {
      const bookingsTrend = await dbAll(`
        SELECT 
          strftime('%Y-%m', createdAt) as month,
          COUNT(*) as count,
          COALESCE(SUM(totalAmount), 0) as revenue
        FROM bookings
        WHERE createdAt >= date('now', '-12 months')
        GROUP BY strftime('%Y-%m', createdAt)
        ORDER BY month
      `);
      chartData.bookingsTrend = {
        labels: bookingsTrend.map(b => b.month),
        data: bookingsTrend.map(b => b.count),
        revenue: bookingsTrend.map(b => b.revenue),
      };
    }
    
    // Users by disability type (bar chart)
    if (chartType === 'all' || chartType === 'usersByDisability') {
      const usersByDisability = await dbAll(`
        SELECT disabilityType, COUNT(*) as count 
        FROM users 
        WHERE role = 'user'
        GROUP BY disabilityType
      `);
      chartData.usersByDisability = {
        labels: usersByDisability.map(u => u.disabilityType),
        data: usersByDisability.map(u => u.count),
      };
    }
    
    // Services by category (bar chart)
    if (chartType === 'all' || chartType === 'servicesByCategory') {
      const servicesByCategory = await dbAll(`
        SELECT category, COUNT(*) as count 
        FROM services 
        GROUP BY category
      `);
      chartData.servicesByCategory = {
        labels: servicesByCategory.map(s => s.category),
        data: servicesByCategory.map(s => s.count),
      };
    }
    
    // Payments by method (pie chart)
    if (chartType === 'all' || chartType === 'paymentsByMethod') {
      const paymentsByMethod = await dbAll(`
        SELECT paymentMethod, COUNT(*) as count, SUM(amount) as total
        FROM payments 
        WHERE paymentStatus = 'Completed'
        GROUP BY paymentMethod
      `);
      chartData.paymentsByMethod = {
        labels: paymentsByMethod.map(p => p.paymentMethod),
        data: paymentsByMethod.map(p => p.count),
        amounts: paymentsByMethod.map(p => p.total),
      };
    }

    res.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        chartType,
        charts: chartData,
      },
    });
  } catch (error) {
    console.error("Chart data error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to generate chart data",
    });
  }
};

// Export report as CSV
export const exportReportCSV = async (req, res) => {
  try {
    const { reportType, startDate, endDate } = req.query;
    
    let headers = [];
    let rows = [];
    let filename = '';
    
    switch (reportType) {
      case 'transactions':
        filename = 'transaction_history';
        headers = ['ID', 'Type', 'Description', 'Status', 'Amount', 'Date'];
        
        const transactions = await getTransactionHistoryInternal(startDate, endDate);
        rows = transactions.map(t => [
          t.id,
          t.type,
          t.description || '',
          t.status || '',
          t.amount || '',
          t.transactionDate || ''
        ]);
        break;
        
      case 'users':
        filename = 'user_activity';
        headers = ['ID', 'User ID', 'Full Name', 'Activity Type', 'Description', 'Date'];
        
        const users = await getUserActivityLogInternal(30);
        rows = users.map(a => [
          a.id,
          a.userId || '',
          a.fullName || '',
          a.activityType || '',
          a.description || '',
          a.createdAt || ''
        ]);
        break;
        
      case 'bookings':
        filename = 'booking_report';
        headers = ['ID', 'User', 'Email', 'Date', 'Time', 'Status', 'Amount'];
        
        const bookings = await dbAll(`
          SELECT b.*, u.fullName as userName
          FROM bookings b
          LEFT JOIN users u ON b.userId = u.id
          ORDER BY b.createdAt DESC
        `);
        rows = bookings.map(b => [
          b.id,
          b.fullName || '',
          b.email || '',
          b.bookingDate || '',
          b.bookingTime || '',
          b.status || '',
          b.totalAmount || 0
        ]);
        break;
        
      case 'payments':
        filename = 'payment_report';
        headers = ['ID', 'Booking ID', 'Amount', 'Method', 'Status', 'Transaction Ref', 'Date'];
        
        const payments = await dbAll(`
          SELECT * FROM payments ORDER BY createdAt DESC
        `);
        rows = payments.map(p => [
          p.id,
          p.bookingId || '',
          p.amount || 0,
          p.paymentMethod || '',
          p.paymentStatus || '',
          p.transactionRef || '',
          p.createdAt || ''
        ]);
        break;
        
      default:
        return res.status(400).json({
          success: false,
          error: "Invalid report type. Use: transactions, users, bookings, or payments",
        });
    }
    
    // Build CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => 
        typeof cell === 'string' && cell.includes(',') ? `"${cell}"` : cell
      ).join(','))
    ].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csvContent);
    
  } catch (error) {
    console.error("Export CSV error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to export report",
    });
  }
};

// Export report as JSON
export const exportReportJSON = async (req, res) => {
  try {
    const { reportType } = req.query;
    
    let data = {};
    let filename = '';
    
    switch (reportType) {
      case 'summary':
        filename = 'summary_report';
        data = await getSummaryReportData();
        break;
        
      case 'transactions':
        filename = 'transaction_history';
        data = await getTransactionHistoryInternal();
        break;
        
      case 'users':
        filename = 'user_activity';
        data = await getUserActivityLogInternal(30);
        break;
        
      case 'bookings':
        filename = 'booking_report';
        data = await dbAll(`SELECT b.*, u.fullName as userName FROM bookings b LEFT JOIN users u ON b.userId = u.id ORDER BY b.createdAt DESC`);
        break;
        
      case 'payments':
        filename = 'payment_report';
        data = await dbAll(`SELECT p.*, b.bookingDate FROM payments p LEFT JOIN bookings b ON p.bookingId = b.id ORDER BY p.createdAt DESC`);
        break;
        
      default:
        return res.status(400).json({
          success: false,
          error: "Invalid report type",
        });
    }
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}_${new Date().toISOString().split('T')[0]}.json`);
    res.json({
      exportedAt: new Date().toISOString(),
      reportType,
      data,
    });
    
  } catch (error) {
    console.error("Export JSON error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to export report",
    });
  }
};

// Helper functions for internal use
async function getTransactionHistoryInternal(startDate, endDate) {
  const limit = 100;
  let transactions = [];
  
  const requests = await dbAll(`
    SELECT id, 'request' as type, subject as description, status, createdAt as transactionDate
    FROM requests ORDER BY createdAt DESC LIMIT ?
  `, [limit]);
  transactions.push(...requests);
  
  const bookings = await dbAll(`
    SELECT id, 'booking' as type, fullName || ' - ' || bookingDate as description, status, totalAmount as amount, createdAt as transactionDate
    FROM bookings ORDER BY createdAt DESC LIMIT ?
  `, [limit]);
  transactions.push(...bookings);
  
  const payments = await dbAll(`
    SELECT id, 'payment' as type, 'Payment for booking: ' || bookingId as description, paymentStatus as status, amount, createdAt as transactionDate
    FROM payments ORDER BY createdAt DESC LIMIT ?
  `, [limit]);
  transactions.push(...payments);
  
  return transactions.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
}

async function getUserActivityLogInternal(days) {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);
  
  let activities = [];
  
  const requests = await dbAll(`
    SELECT r.id, r.userId, u.fullName, 'Created Request' as activityType, r.subject as description, r.status, r.createdAt
    FROM requests r LEFT JOIN users u ON r.userId = u.id
    WHERE r.createdAt >= ? ORDER BY r.createdAt DESC LIMIT 50
  `, [sinceDate.toISOString()]);
  activities.push(...requests);
  
  const bookings = await dbAll(`
    SELECT b.id, b.userId, u.fullName, 'Created Booking' as activityType, b.fullName || ' - ' || b.bookingDate as description, b.status, b.createdAt
    FROM bookings b LEFT JOIN users u ON b.userId = u.id
    WHERE b.createdAt >= ? ORDER BY b.createdAt DESC LIMIT 50
  `, [sinceDate.toISOString()]);
  activities.push(...bookings);
  
  return activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function getSummaryReportData() {
  const totalUsers = await dbGet(`SELECT COUNT(*) as count FROM users`);
  const totalRequests = await dbGet(`SELECT COUNT(*) as count FROM requests`);
  const totalServices = await dbGet(`SELECT COUNT(*) as count FROM services`);
  const totalBookings = await dbGet(`SELECT COUNT(*) as count FROM bookings`);
  const totalRevenue = await dbGet(`SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE paymentStatus = 'Completed'`);
  
  return {
    generatedAt: new Date().toISOString(),
    users: totalUsers?.count || 0,
    requests: totalRequests?.count || 0,
    services: totalServices?.count || 0,
    bookings: totalBookings?.count || 0,
    revenue: totalRevenue?.total || 0,
  };
}