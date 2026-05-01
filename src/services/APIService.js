/**
 * API Service - Communicates with backend API
 */

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

class APIService {
  constructor() {
    this.token = localStorage.getItem("token");
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem("token", token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem("token");
  }

  getHeaders() {
    return {
      "Content-Type": "application/json",
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
    };
  }

  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "API request failed");
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  }

  // Auth endpoints
  async register(formData) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(formData),
    });
  }

  async login(username, password) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async logout() {
    try {
      await this.request("/auth/logout", { method: "POST" });
    } finally {
      this.clearToken();
    }
  }

  async getCurrentUser() {
    return this.request("/auth/me");
  }

  // Request endpoints
  async createRequest(subject, message) {
    return this.request("/requests", {
      method: "POST",
      body: JSON.stringify({ subject, message }),
    });
  }

  async getUserRequests() {
    return this.request("/requests/my-requests");
  }

  async getAllRequests() {
    return this.request("/requests");
  }

  async updateRequest(id, subject, message) {
    return this.request(`/requests/${id}`, {
      method: "PUT",
      body: JSON.stringify({ subject, message }),
    });
  }

  async deleteRequest(id) {
    return this.request(`/requests/${id}`, { method: "DELETE" });
  }

  async updateStatus(id, status) {
    return this.request(`/requests/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  }

  async getStatistics() {
    return this.request("/requests/admin/statistics");
  }
}

export default new APIService();
