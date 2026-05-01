import bcrypt from "bcryptjs";
import { dbGet, dbAll, dbRun } from "../config/db.js";
import { generateToken } from "../middleware/auth.js";

export const register = async (req, res) => {
  try {
    const { fullName, disabilityType, contactInfo, username, password, confirmPassword } = req.body;

    // Validation
    if (!fullName || !disabilityType || !contactInfo || !username || !password || !confirmPassword) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: "Password must be at least 6 characters." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, error: "Passwords do not match." });
    }

    // Email validation
    if (contactInfo.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactInfo)) {
        return res.status(400).json({ success: false, error: "Invalid email format." });
      }
    }

    // Check if username exists
    const existingUser = await dbGet("SELECT id FROM users WHERE username = ?", [username.trim()]);
    if (existingUser) {
      return res.status(400).json({ success: false, error: "Username already exists." });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Create new user
    const userId = Date.now().toString();
    await dbRun(
      `INSERT INTO users (id, fullName, disabilityType, contactInfo, username, password, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, fullName.trim(), disabilityType.trim(), contactInfo.trim(), username.trim(), hashedPassword, "user"]
    );

    res.status(201).json({
      success: true,
      message: "Registration successful. You can now sign in.",
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ success: false, error: "Registration failed." });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Please fill in all fields." });
    }

    // Find user
    const user = await dbGet("SELECT * FROM users WHERE username = ?", [username.trim()]);
    if (!user) {
      return res.status(401).json({ success: false, error: "User not found." });
    }

    // Verify password
    const isPasswordCorrect = bcrypt.compareSync(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ success: false, error: "Incorrect password." });
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    // Return user data (without password)
    const sessionUser = {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      role: user.role,
    };

    res.json({
      success: true,
      message: "Login successful",
      user: sessionUser,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, error: "Login failed." });
  }
};

export const logout = (req, res) => {
  // Token is invalidated client-side; server just confirms
  res.json({ success: true, message: "Logged out successfully" });
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await dbGet("SELECT id, fullName, username, role FROM users WHERE id = ?", [req.user.userId]);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found." });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch user." });
  }
};
