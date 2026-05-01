import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

function ProfileSettings() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [profileData, setProfileData] = useState({
    fullName: currentUser?.fullName || "",
    disabilityType: currentUser?.disabilityType || "",
    contactInfo: currentUser?.contactInfo || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    statusUpdates: true,
    announcements: true,
    highContrast: false,
    textToSpeech: false,
  });

  const handleProfileChange = (e) => {
    setProfileData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePasswordChange = (e) => {
    setPasswordData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePreferenceChange = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setToast({ message: "Profile updated successfully!", type: "success" });
      setLoading(false);
    }, 500);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setToast({ message: "Passwords do not match!", type: "error" });
      return;
    }
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setToast({ message: "Password changed successfully!", type: "success" });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setLoading(false);
    }, 500);
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setToast({ message: "Preferences saved!", type: "success" });
      setLoading(false);
    }, 500);
  };

  const handleLogoutAllDevices = async () => {
    if (confirm("Are you sure you want to log out from all devices?")) {
      await logout();
      navigate("/");
      setToast({ message: "Logged out from all devices", type: "success" });
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <h1>⚙️ Account Settings</h1>
        <p className="page-subtitle">Manage your profile, security, and preferences.</p>

        <div className="settings-container">
          <div className="settings-tabs">
            <button
              className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              👤 Profile
            </button>
            <button
              className={`tab-btn ${activeTab === "security" ? "active" : ""}`}
              onClick={() => setActiveTab("security")}
            >
              🔒 Security
            </button>
            <button
              className={`tab-btn ${activeTab === "preferences" ? "active" : ""}`}
              onClick={() => setActiveTab("preferences")}
            >
              🎨 Preferences
            </button>
          </div>

          <div className="settings-content">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="settings-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={profileData.fullName}
                    onChange={handleProfileChange}
                    placeholder="Your full name"
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Disability Type</label>
                  <input
                    type="text"
                    name="disabilityType"
                    value={profileData.disabilityType}
                    onChange={handleProfileChange}
                    placeholder="e.g., Mobility, Visual, Hearing"
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Contact Information</label>
                  <input
                    type="text"
                    name="contactInfo"
                    value={profileData.contactInfo}
                    onChange={handleProfileChange}
                    placeholder="Email or phone number"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={loading}
                  style={{ marginTop: "20px" }}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </form>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
              <div>
                <form onSubmit={handleChangePassword} className="settings-form">
                  <h3 style={{ marginBottom: "20px" }}>Change Password</h3>

                  <div className="form-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      disabled={loading}
                    />
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                      disabled={loading}
                    />
                  </div>

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={loading}
                    style={{ marginTop: "20px" }}
                  >
                    {loading ? "Updating..." : "Update Password"}
                  </button>
                </form>

                <div className="security-section" style={{ marginTop: "40px" }}>
                  <h3>Other Security Options</h3>
                  <button
                    className="secondary-btn danger"
                    onClick={handleLogoutAllDevices}
                    style={{ marginTop: "20px" }}
                  >
                    🚪 Logout from All Devices
                  </button>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <form onSubmit={handleSavePreferences} className="settings-form">
                <h3 style={{ marginBottom: "20px" }}>Notification Preferences</h3>

                <div className="preference-item">
                  <div className="preference-info">
                    <label>Email Notifications</label>
                    <p>Receive email updates about your requests</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.emailNotifications}
                    onChange={() => handlePreferenceChange("emailNotifications")}
                  />
                </div>

                <div className="preference-item">
                  <div className="preference-info">
                    <label>Status Updates</label>
                    <p>Get notified when request status changes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.statusUpdates}
                    onChange={() => handlePreferenceChange("statusUpdates")}
                  />
                </div>

                <div className="preference-item">
                  <div className="preference-info">
                    <label>Announcements</label>
                    <p>Receive system announcements and news</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.announcements}
                    onChange={() => handlePreferenceChange("announcements")}
                  />
                </div>

                <h3 style={{ marginTop: "30px", marginBottom: "20px" }}>
                  Accessibility Options
                </h3>

                <div className="preference-item">
                  <div className="preference-info">
                    <label>High Contrast Mode</label>
                    <p>Enhance visibility with higher contrast colors</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.highContrast}
                    onChange={() => handlePreferenceChange("highContrast")}
                  />
                </div>

                <div className="preference-item">
                  <div className="preference-info">
                    <label>Text-to-Speech</label>
                    <p>Enable audio reading of page content</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.textToSpeech}
                    onChange={() => handlePreferenceChange("textToSpeech")}
                  />
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={loading}
                  style={{ marginTop: "20px" }}
                >
                  {loading ? "Saving..." : "Save Preferences"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}

export default ProfileSettings;
