import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import RequestService from "../services/RequestService";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import RequestTimeline from "../components/RequestTimeline";

function MyRequests() {
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    subject: "",
    message: "",
  });

  const [requests, setRequests] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });

  const loadRequests = async () => {
    try {
      const result = await RequestService.getUserRequests();
      if (result.success) {
        setRequests(result.requests);
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error("Failed to load requests:", error);
      setError("Failed to load requests.");
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const resetForm = () => {
    setFormData({
      subject: "",
      message: "",
    });
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (editingId) {
        const result = await RequestService.updateRequest(
          editingId,
          formData.subject,
          formData.message
        );

        if (result.success) {
          setToast({ message: "Request updated successfully!", type: "success" });
          resetForm();
          await loadRequests();
        } else {
          setError(result.error);
        }
      } else {
        const result = await RequestService.createRequest(
          formData.subject,
          formData.message
        );

        if (result.success) {
          setToast({ message: "Request created successfully!", type: "success" });
          resetForm();
          await loadRequests();
        } else {
          setError(result.error);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (request) => {
    setFormData({
      subject: request.subject,
      message: request.message,
    });
    setEditingId(request.id);
    setError("");
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      const result = await RequestService.deleteRequest(deleteConfirm.id);

      if (result.success) {
        setToast({ message: "Request deleted successfully!", type: "success" });
        await loadRequests();
        if (editingId === deleteConfirm.id) {
          resetForm();
        }
      } else {
        setError(result.error);
      }
    } finally {
      setDeleteConfirm({ isOpen: false, id: null });
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container">
        <h1>My Requests</h1>
        <p className="page-subtitle">
          Create, update, and delete your support requests.
        </p>

        <div className="request-layout">
          <div className="form-card">
            <h3>{editingId ? "Edit Request" : "Create Request"}</h3>

            <form onSubmit={handleSubmit} className="auth-form">
              <input
                type="text"
                name="subject"
                placeholder="Request Subject"
                value={formData.subject}
                onChange={handleChange}
                disabled={loading}
              />

              <textarea
                name="message"
                placeholder="Request Message"
                value={formData.message}
                onChange={handleChange}
                rows="5"
                disabled={loading}
              />

              {error && <p className="error-text">{error}</p>}

              <div className="btn-group">
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? "Processing..." : editingId ? "Update Request" : "Add Request"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetForm}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="list-card">
            <h3>Request List</h3>

            <div style={{ marginBottom: "16px", display: "flex", gap: "12px" }}>
              <input
                type="text"
                placeholder="🔍 Search requests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                }}
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "8px 12px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  minWidth: "120px",
                }}
              >
                <option value="all">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Review">In Review</option>
                <option value="Approved">Approved</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {requests.length === 0 ? (
              <p className="empty-text">No requests yet.</p>
            ) : (
              requests
                .filter((request) => {
                  const matchesSearch =
                    request.subject
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    request.message
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase());
                  const matchesFilter =
                    filterStatus === "all" || request.status === filterStatus;
                  return matchesSearch && matchesFilter;
                })
                .map((request) => (
                  <div key={request.id} className="request-item">
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "start",
                          marginBottom: "8px",
                        }}
                      >
                        <h4>{request.subject}</h4>
                        <StatusBadge status={request.status} size="small" />
                      </div>
                      <p>{request.message}</p>
                      <small style={{ color: "#94a3b8" }}>
                        Created: {new Date(request.createdAt).toLocaleDateString()}
                      </small>
                    </div>

                    <div className="request-actions">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        style={{
                          padding: "6px 12px",
                          background: "#3b82f6",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleEdit(request)}
                        disabled={loading}
                        style={{
                          padding: "6px 12px",
                          background: "#667eea",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() =>
                          setDeleteConfirm({ isOpen: true, id: request.id })
                        }
                        disabled={loading}
                        style={{
                          padding: "6px 12px",
                          background: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {selectedRequest && (
          <div
            className="modal-overlay"
            onClick={() => setSelectedRequest(null)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>{selectedRequest.subject}</h3>
              <p style={{ marginTop: "12px", color: "#64748b" }}>
                {selectedRequest.message}
              </p>
              <div style={{ marginTop: "16px" }}>
                <StatusBadge status={selectedRequest.status} />
              </div>
              <RequestTimeline request={selectedRequest} />
              <button
                onClick={() => setSelectedRequest(null)}
                className="primary-btn"
                style={{ marginTop: "16px", width: "100%" }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Delete Request"
        message="Are you sure you want to delete this request? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null })}
        isDangerous={true}
      />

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

export default MyRequests;