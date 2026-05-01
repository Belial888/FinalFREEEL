/**
 * StorageService - Centralized localStorage management
 * Provides safe access to all stored data with error handling
 */

const StorageService = {
  // Users
  getUsers: () => {
    try {
      return JSON.parse(localStorage.getItem("users")) || [];
    } catch (error) {
      console.error("Error reading users:", error);
      return [];
    }
  },

  setUsers: (users) => {
    try {
      localStorage.setItem("users", JSON.stringify(users));
      return true;
    } catch (error) {
      console.error("Error saving users:", error);
      return false;
    }
  },

  addUser: (user) => {
    const users = StorageService.getUsers();
    const updated = [...users, user];
    return StorageService.setUsers(updated);
  },

  // Requests
  getRequests: () => {
    try {
      return JSON.parse(localStorage.getItem("requests")) || [];
    } catch (error) {
      console.error("Error reading requests:", error);
      return [];
    }
  },

  setRequests: (requests) => {
    try {
      localStorage.setItem("requests", JSON.stringify(requests));
      return true;
    } catch (error) {
      console.error("Error saving requests:", error);
      return false;
    }
  },

  // Current User Session
  getCurrentUser: () => {
    try {
      const user = localStorage.getItem("currentUser");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("Error reading current user:", error);
      return null;
    }
  },

  setCurrentUser: (user) => {
    try {
      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
      } else {
        localStorage.removeItem("currentUser");
      }
      return true;
    } catch (error) {
      console.error("Error saving current user:", error);
      return false;
    }
  },

  clearCurrentUser: () => {
    localStorage.removeItem("currentUser");
  },

  // Initialize app data
  initialize: () => {
    const users = StorageService.getUsers();
    const requests = StorageService.getRequests();

    if (requests.length === 0) {
      StorageService.setRequests([]);
    }

    return { users, requests };
  },
};

export default StorageService;
