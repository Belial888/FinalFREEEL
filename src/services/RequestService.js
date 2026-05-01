import APIService from "./APIService";

/**
 * RequestService - Handles request management via API
 */

const RequestService = {
  // Get all requests (admin only)
  getAllRequests: async () => {
    try {
      const response = await APIService.getAllRequests();
      return response.success ? { success: true, requests: response.requests } : response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to fetch requests." };
    }
  },

  // Get user's requests
  getUserRequests: async () => {
    try {
      const response = await APIService.getUserRequests();
      return response.success ? { success: true, requests: response.requests } : response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to fetch requests." };
    }
  },

  // Create new request
  createRequest: async (subject, message) => {
    if (!subject?.trim() || !message?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }

    try {
      const response = await APIService.createRequest(subject, message);
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to create request." };
    }
  },

  // Update request
  updateRequest: async (requestId, subject, message) => {
    if (!subject?.trim() || !message?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }

    try {
      const response = await APIService.updateRequest(requestId, subject, message);
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to update request." };
    }
  },

  // Delete request
  deleteRequest: async (requestId) => {
    try {
      const response = await APIService.deleteRequest(requestId);
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to delete request." };
    }
  },

  // Update request status (admin only)
  updateStatus: async (requestId, newStatus) => {
    const validStatuses = ["Pending", "In Review", "Approved", "Completed", "Rejected"];

    if (!validStatuses.includes(newStatus)) {
      return { success: false, error: "Invalid status." };
    }

    try {
      const response = await APIService.updateStatus(requestId, newStatus);
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to update status." };
    }
  },

  // Get request statistics (admin only)
  getStatistics: async () => {
    try {
      const response = await APIService.getStatistics();
      return response.success ? { success: true, stats: response.stats } : response;
    } catch (error) {
      return { success: false, error: error.message || "Failed to fetch statistics." };
    }
  },
};

export default RequestService;
