import { createContext, useState, useContext, useEffect } from "react";
import AuthService from "../services/AuthService";

/**
 * AuthContext - Provides global authentication state
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // Verify token and get current user from backend
          const user = await AuthService.verifyToken();
          if (user) {
            setCurrentUser(user);
          } else {
            // Token expired or invalid
            localStorage.removeItem("token");
            localStorage.removeItem("currentUser");
          }
        } else {
          const storedUser = AuthService.getCurrentUser();
          if (storedUser) {
            setCurrentUser(storedUser);
          }
        }
      } catch (err) {
        console.error("Auth initialization failed:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (username, password) => {
    setError(null);
    try {
      const result = await AuthService.login(username, password);

      if (result.success) {
        setCurrentUser(result.user);
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const register = async (formData) => {
    setError(null);
    try {
      const result = await AuthService.register(formData);

      if (!result.success) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      return { success: true, message: result.message };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
    } finally {
      setCurrentUser(null);
      setError(null);
    }
  };

  const value = {
    currentUser,
    loading,
    error,
    setError,
    login,
    register,
    logout,
    isAuthenticated: !!currentUser,
    isAdmin: currentUser?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
