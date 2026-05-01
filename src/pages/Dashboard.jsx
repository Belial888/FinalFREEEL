import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import RequestService from "../services/RequestService";
import StatusBadge from "../components/StatusBadge";
import Navbar from "../components/Navbar";

function Dashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    completedRequests: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const result = await RequestService.getUserRequests();
        if (result.success) {
          const requests = result.requests;
          setStats({
            totalRequests: requests.length,
            pendingRequests: requests.filter(r => r.status === 'Pending').length,
            approvedRequests: requests.filter(r => r.status === 'Approved').length,
            completedRequests: requests.filter(r => r.status === 'Completed').length
          });
          // Get 3 most recent requests
          setRecentRequests(requests.slice(0, 3));
        }
      } catch (error) {
        console.error("Failed to load requests:", error);
      } finally {
        setLoading(false);
      }
    };

    // Load announcements (simulated)
    setAnnouncements([
      {
        id: 1,
        title: "New Mobility Assistance Program",
        content: "Applications are now open for eligible PWD individuals.",
        date: new Date(2026, 3, 18),
        urgent: true,
      },
      {
        id: 2,
        title: "Medical Support Processing Time",
        content: "Requests may take 3-5 working days for review.",
        date: new Date(2026, 3, 15),
        urgent: false,
      }
    ]);

    loadDashboardData();
  }, [currentUser?.id]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="loading-spinner">Loading dashboard...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="page-container">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-content">
            <h1>Welcome back, {currentUser.fullName}!</h1>
            <p className="welcome-subtitle">
              Here's what's happening with your requests and account today.
            </p>
            <div className="quick-actions">
              <Link to="/my-requests" className="action-btn primary">
                <span className="action-icon">📝</span>
                Create Request
              </Link>
              <Link to="/services" className="action-btn secondary">
                <span className="action-icon">🔎</span>
                Browse Services
              </Link>
              <Link to="/announcements" className="action-btn secondary">
                <span className="action-icon">📢</span>
                View Announcements
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.totalRequests}</h3>
              <p>Total Requests</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{stats.pendingRequests}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.approvedRequests}</h3>
              <p>Approved</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎉</div>
            <div className="stat-content">
              <h3>{stats.completedRequests}</h3>
              <p>Completed</p>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Recent Requests */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Recent Requests</h2>
              <Link to="/my-requests" className="view-all-link">View All</Link>
            </div>
            {recentRequests.length > 0 ? (
              <div className="recent-requests">
                {recentRequests.map(request => (
                  <div key={request.id} className="recent-request-item">
                    <div className="request-info">
                      <h4>{request.subject}</h4>
                      <p className="request-date">Created {formatDate(request.createdAt)}</p>
                    </div>
                    <StatusBadge status={request.status} size="small" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <p>No requests yet</p>
                <Link to="/my-requests" className="empty-action">Create your first request</Link>
              </div>
            )}
          </div>

          {/* Announcements */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Latest Announcements</h2>
              <Link to="/announcements" className="view-all-link">View All</Link>
            </div>
            <div className="announcements-list">
              {announcements.map(announcement => (
                <div key={announcement.id} className={`announcement-item ${announcement.urgent ? 'urgent' : ''}`}>
                  <div className="announcement-header">
                    <h4>{announcement.title}</h4>
                    {announcement.urgent && <span className="urgent-badge">Urgent</span>}
                  </div>
                  <p>{announcement.content}</p>
                  <span className="announcement-date">{formatDate(announcement.date)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;