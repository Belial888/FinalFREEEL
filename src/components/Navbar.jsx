import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { currentUser, logout } = useAuth();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const isActive = (path) => (location.pathname === path ? "active-link" : "");

  if (!currentUser) return null;

  return (
    <div className="navbar">
      <div className="navbar-left">
        <h2>PWDConnect PH</h2>
        <span className="role-badge">
          {currentUser.role === "admin" ? "Admin" : "User"}
        </span>
      </div>

      <div className="navbar-links">
        {currentUser.role === "user" && (
          <>
            <Link to="/dashboard" className={isActive("/dashboard")}>
              Dashboard
            </Link>
            <Link to="/requests" className={isActive("/requests")}>
              My Requests
            </Link>
            <Link to="/services" className={isActive("/services")}>
              Services
            </Link>
            <Link to="/announcements" className={isActive("/announcements")}>
              📢 Updates
            </Link>
          </>
        )}

        {currentUser.role === "admin" && (
          <>
            <Link to="/admin" className={isActive("/admin")}>
              Admin Dashboard
            </Link>
            <Link to="/admin/services" className={isActive("/admin/services")}> 
              Service Catalog
            </Link>
            <Link to="/announcements" className={isActive("/announcements")}>
              📢 Updates
            </Link>
          </>
        )}

        <Link to="/settings" className={isActive("/settings")}>
          ⚙️ Settings
        </Link>

        <button className="logout-btn" onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default Navbar;