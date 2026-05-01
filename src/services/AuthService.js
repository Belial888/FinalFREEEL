import APIService from "./APIService";

/**
 * AuthService - Handles authentication logic via API
 */

const AuthService = {
  // Login user via API
  login: async (username, password) => {
    if (!username?.trim() || !password?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }

    try {
      const response = await APIService.login(username, password);
      if (response.success) {
        localStorage.setItem("currentUser", JSON.stringify(response.user));
      }
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Login failed." };
    }
  },

  // Register new user via API
  register: async (formData) => {
    // Validate form
    const validation = AuthService.validateRegistration(formData);
    if (!validation.success) {
      return validation;
    }

    try {
      const response = await APIService.register(formData);
      return response;
    } catch (error) {
      return { success: false, error: error.message || "Registration failed." };
    }
  },

  // Validate registration form
  validateRegistration: (formData) => {
    const { fullName, disabilityType, contactInfo, username, password, confirmPassword } = formData;

    if (!fullName?.trim() || !disabilityType?.trim() || !contactInfo?.trim() || !username?.trim() || !password?.trim() || !confirmPassword?.trim()) {
      return { success: false, error: "Please fill in all fields." };
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    if (password !== confirmPassword) {
      return { success: false, error: "Passwords do not match." };
    }

    // Simple email validation for contactInfo
    if (contactInfo.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactInfo)) {
        return { success: false, error: "Invalid email format." };
      }
    }

    return { success: true };
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    try {
      const user = localStorage.getItem("currentUser");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  // Set current user
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
    }
  },

  // Logout
  logout: async () => {
    try {
      await APIService.logout();
    } finally {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
    }
  },

  // Verify token and get current user
  verifyToken: async () => {
    try {
      const response = await APIService.getCurrentUser();
      if (response.success) {
        AuthService.setCurrentUser(response.user);
        return response.user;
      }
      return null;
    } catch {
      return null;
    }
  },
};

export default AuthService;
