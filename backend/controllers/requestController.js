import { dbGet, dbAll, dbRun } from "../config/db.js";

export const createRequest = async (req, res) => {
  try {
    const { subject, message } = req.body;
    const userId = req.user.userId;

    if (!subject || !message) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    // Get user info
    const user = await dbGet("SELECT fullName FROM users WHERE id = ?", [userId]);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found." });
    }

    // Create request
    const requestId = Date.now().toString();
    await dbRun(
      `INSERT INTO requests (id, userId, fullName, subject, message, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [requestId, userId, user.fullName, subject.trim(), message.trim(), "Pending"]
    );

    res.status(201).json({
      success: true,
      message: "Request created successfully!",
      requestId,
    });
  } catch (error) {
    console.error("Create request error:", error);
    res.status(500).json({ success: false, error: "Failed to create request." });
  }
};

export const getUserRequests = async (req, res) => {
  try {
    const userId = req.user.userId;

    const requests = await dbAll(
      "SELECT * FROM requests WHERE userId = ? ORDER BY createdAt DESC",
      [userId]
    );

    res.json({ success: true, requests });
  } catch (error) {
    console.error("Get user requests error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch requests." });
  }
};

export const getAllRequests = async (req, res) => {
  try {
    // Only admins can fetch all requests
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const requests = await dbAll(
      "SELECT * FROM requests ORDER BY createdAt DESC"
    );

    res.json({ success: true, requests });
  } catch (error) {
    console.error("Get all requests error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch requests." });
  }
};

export const updateRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { subject, message } = req.body;
    const userId = req.user.userId;

    if (!subject || !message) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    // Verify ownership
    const request = await dbGet("SELECT userId FROM requests WHERE id = ?", [id]);
    if (!request) {
      return res.status(404).json({ success: false, error: "Request not found." });
    }

    if (request.userId !== userId) {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    // Update request
    await dbRun(
      "UPDATE requests SET subject = ?, message = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?",
      [subject.trim(), message.trim(), id]
    );

    res.json({ success: true, message: "Request updated successfully!" });
  } catch (error) {
    console.error("Update request error:", error);
    res.status(500).json({ success: false, error: "Failed to update request." });
  }
};

export const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Verify ownership
    const request = await dbGet("SELECT userId FROM requests WHERE id = ?", [id]);
    if (!request) {
      return res.status(404).json({ success: false, error: "Request not found." });
    }

    if (request.userId !== userId) {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    // Delete request
    await dbRun("DELETE FROM requests WHERE id = ?", [id]);

    res.json({ success: true, message: "Request deleted successfully!" });
  } catch (error) {
    console.error("Delete request error:", error);
    res.status(500).json({ success: false, error: "Failed to delete request." });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Only admins can update status
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const validStatuses = ["Pending", "In Review", "Approved", "Completed", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: "Invalid status." });
    }

    // Update status
    await dbRun(
      "UPDATE requests SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?",
      [status, id]
    );

    res.json({ success: true, message: `Status updated to ${status}!` });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ success: false, error: "Failed to update status." });
  }
};

export const getStatistics = async (req, res) => {
  try {
    // Only admins can fetch statistics
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Unauthorized" });
    }

    const users = await dbAll("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const totalRequests = await dbAll("SELECT COUNT(*) as count FROM requests");
    const pendingRequests = await dbAll("SELECT COUNT(*) as count FROM requests WHERE status = 'Pending'");
    const approvedRequests = await dbAll("SELECT COUNT(*) as count FROM requests WHERE status = 'Approved'");
    const completedRequests = await dbAll("SELECT COUNT(*) as count FROM requests WHERE status = 'Completed'");

    res.json({
      success: true,
      stats: {
        totalUsers: users[0]?.count || 0,
        totalRequests: totalRequests[0]?.count || 0,
        pendingRequests: pendingRequests[0]?.count || 0,
        approvedRequests: approvedRequests[0]?.count || 0,
        completedRequests: completedRequests[0]?.count || 0,
      },
    });
  } catch (error) {
    console.error("Get statistics error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch statistics." });
  }
};
