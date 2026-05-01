import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // Simulate fetching announcements
    setAnnouncements([
      {
        id: 1,
        title: "New Mobility Assistance Program",
        content: "We're excited to announce the launch of our new mobility assistance program. Applications are now open for eligible PWD individuals.",
        date: new Date(2026, 3, 18),
        category: "Program",
        pinned: true,
      },
      {
        id: 2,
        title: "System Maintenance Scheduled",
        content: "Scheduled maintenance on April 20-21. The system will be down from 12 AM to 6 AM for upgrades.",
        date: new Date(2026, 3, 16),
        category: "Maintenance",
        pinned: false,
      },
      {
        id: 3,
        title: "Medical Support Processing Time",
        content: "Please note that medical support requests may take 3-5 working days for review. Thank you for your patience.",
        date: new Date(2026, 3, 15),
        category: "Update",
        pinned: false,
      },
      {
        id: 4,
        title: "New Accessibility Features",
        content: "We've added text-to-speech and high-contrast mode to our platform. Check Settings to enable these features.",
        date: new Date(2026, 3, 12),
        category: "Feature",
        pinned: false,
      },
    ]);
    setLoading(false);
  }, []);

  const getCategoryColor = (category) => {
    const colors = {
      Program: "#667eea",
      Maintenance: "#f59e0b",
      Update: "#10b981",
      Feature: "#8b5cf6",
    };
    return colors[category] || "#64748b";
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <h1>📢 Announcements & Updates</h1>
        <p className="page-subtitle">
          Stay informed about programs, updates, and important notices.
        </p>

        {loading ? (
          <p className="loading-screen">Loading announcements...</p>
        ) : (
          <div className="announcements-list">
            {announcements.length === 0 ? (
              <div className="empty-state">
                <p>No announcements yet.</p>
              </div>
            ) : (
              announcements.map((announcement) => (
                <div key={announcement.id} className="announcement-card">
                  {announcement.pinned && (
                    <div className="pinned-badge">📌 Pinned</div>
                  )}
                  <div className="announcement-header">
                    <div className="announcement-category">
                      <span
                        className="category-badge"
                        style={{ backgroundColor: getCategoryColor(announcement.category) }}
                      >
                        {announcement.category}
                      </span>
                    </div>
                    <p className="announcement-date">
                      {new Date(announcement.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <h3>{announcement.title}</h3>
                  <p className="announcement-content">{announcement.content}</p>
                </div>
              ))
            )}
          </div>
        )}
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

export default Announcements;
