import { useEffect, useState } from "react";
import RequestService from "../services/RequestService";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import StatusBadge from "../components/StatusBadge";
import APIService from "../services/APIService";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [stats, setStats] = useState({});
  
  // Report states
  const [activeTab, setActiveTab] = useState("overview");
  const [reportData, setReportData] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [transactionData, setTransactionData] = useState(null);
  const [activityData, setActivityData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportType, setReportType] = useState("summary");

  const loadData = async () => {
    try {
      const allRequestsResult = await RequestService.getAllRequests();
      const statsResult = await RequestService.getStatistics();

      if (allRequestsResult.success) {
        setRequests(allRequestsResult.requests);
      }
      if (statsResult.success) {
        setStats(statsResult.stats);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load report data based on type
  const loadReport = async (type) => {
    setReportLoading(true);
    setReportType(type);
    try {
      let endpoint = "";
      switch (type) {
        case "summary":
          endpoint = "/reports/summary";
          break;
        case "transactions":
          endpoint = "/reports/transactions";
          break;
        case "activity":
          endpoint = "/reports/activity";
          break;
        case "charts":
          endpoint = "/reports/charts";
          break;
        default:
          endpoint = "/reports/summary";
      }
      
      const result = await APIService.get(endpoint);
      
      if (result.success) {
        switch (type) {
          case "summary":
            setReportData(result.data);
            break;
          case "transactions":
            setTransactionData(result.data);
            break;
          case "activity":
            setActivityData(result.data);
            break;
          case "charts":
            setChartData(result.data);
            break;
        }
      } else {
        setToast({ message: result.error || "Failed to load report", type: "error" });
      }
    } catch (error) {
      setToast({ message: "Error loading report: " + error.message, type: "error" });
    } finally {
      setReportLoading(false);
    }
  };

  // Export report as CSV
  const exportCSV = async (type) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/reports/export/csv?reportType=${type}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${type}_report_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setToast({ message: "Report exported successfully!", type: "success" });
      }
    } catch (error) {
      setToast({ message: "Export failed: " + error.message, type: "error" });
    }
  };

  // Export report as JSON
  const exportJSON = async (type) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000/api/reports/export/json?reportType=${type}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${type}_report_${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setToast({ message: "Report exported successfully!", type: "success" });
      }
    } catch (error) {
      setToast({ message: "Export failed: " + error.message, type: "error" });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const result = await RequestService.updateStatus(id, newStatus);

      if (result.success) {
        setToast({ message: `Status updated to ${newStatus}!`, type: "success" });
        await loadData();
      } else {
        setToast({ message: result.error, type: "error" });
      }
    } catch (error) {
      setToast({ message: error.message, type: "error" });
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container">
        <h1>Admin Dashboard</h1>
        <p className="page-subtitle">
          View registered users and manage support requests.
        </p>

        {loading ? (
          <p className="loading-screen">Loading data...</p>
        ) : (
          <>
            <div className="card-grid">
              <div className="info-card">
                <h3>📊 Total Requests</h3>
                <p style={{ fontSize: "32px", fontWeight: "bold", color: "#667eea" }}>
                  {stats.totalRequests}
                </p>
              </div>

              <div className="info-card">
                <h3>⏳ Pending</h3>
                <p style={{ fontSize: "32px", fontWeight: "bold", color: "#f59e0b" }}>
                  {stats.pendingRequests}
                </p>
              </div>

              <div className="info-card">
                <h3>✅ Approved</h3>
                <p style={{ fontSize: "32px", fontWeight: "bold", color: "#10b981" }}>
                  {stats.approvedRequests}
                </p>
              </div>

              <div className="info-card">
                <h3>🎉 Completed</h3>
                <p style={{ fontSize: "32px", fontWeight: "bold", color: "#8b5cf6" }}>
                  {stats.completedRequests || 0}
                </p>
              </div>
            </div>

            {/* Report Generation Section */}
            <div className="table-card" style={{ marginTop: "24px" }}>
              <h3>📊 Report Generation</h3>
              <p style={{ marginBottom: "16px", color: "#64748b" }}>
                Generate and export system reports for analysis.
              </p>
              
              {/* Tab Navigation */}
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
                <button
                  onClick={() => { setActiveTab("overview"); loadReport("summary"); }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: activeTab === "overview" ? "2px solid #667eea" : "1px solid #cbd5e1",
                    background: activeTab === "overview" ? "#667eea" : "white",
                    color: activeTab === "overview" ? "white" : "#475569",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  📈 Summary
                </button>
                <button
                  onClick={() => { setActiveTab("transactions"); loadReport("transactions"); }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: activeTab === "transactions" ? "2px solid #667eea" : "1px solid #cbd5e1",
                    background: activeTab === "transactions" ? "#667eea" : "white",
                    color: activeTab === "transactions" ? "white" : "#475569",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  💳 Transactions
                </button>
                <button
                  onClick={() => { setActiveTab("activity"); loadReport("activity"); }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: activeTab === "activity" ? "2px solid #667eea" : "1px solid #cbd5e1",
                    background: activeTab === "activity" ? "#667eea" : "white",
                    color: activeTab === "activity" ? "white" : "#475569",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  👤 Activity
                </button>
                <button
                  onClick={() => { setActiveTab("charts"); loadReport("charts"); }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: activeTab === "charts" ? "2px solid #667eea" : "1px solid #cbd5e1",
                    background: activeTab === "charts" ? "#667eea" : "white",
                    color: activeTab === "charts" ? "white" : "#475569",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  📉 Charts
                </button>
              </div>

              {/* Export Buttons */}
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                <button
                  onClick={() => exportCSV(reportType)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    background: "#10b981",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: "500",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  📥 Export CSV
                </button>
                <button
                  onClick={() => exportJSON(reportType)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    background: "#6366f1",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: "500",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  📥 Export JSON
                </button>
              </div>

              {/* Report Content */}
              {reportLoading ? (
                <p style={{ textAlign: "center", padding: "20px" }}>Loading report...</p>
              ) : (
                <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "8px" }}>
                  {/* Summary Report */}
                  {activeTab === "overview" && reportData && (
                    <div>
                      <h4 style={{ marginBottom: "12px" }}>📊 System Summary</h4>
                      <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "16px" }}>
                        Generated: {new Date(reportData.generatedAt).toLocaleString()}
                      </p>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
                        <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: "12px", color: "#64748b" }}>👥 Total Users</p>
                          <p style={{ fontSize: "24px", fontWeight: "bold" }}>{reportData.users?.total || 0}</p>
                        </div>
                        <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: "12px", color: "#64748b" }}>📋 Total Requests</p>
                          <p style={{ fontSize: "24px", fontWeight: "bold" }}>{reportData.requests?.total || 0}</p>
                        </div>
                        <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: "12px", color: "#64748b" }}>📅 Total Bookings</p>
                          <p style={{ fontSize: "24px", fontWeight: "bold" }}>{reportData.bookings?.total || 0}</p>
                        </div>
                        <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <p style={{ fontSize: "12px", color: "#64748b" }}>💰 Total Revenue</p>
                          <p style={{ fontSize: "24px", fontWeight: "bold", color: "#10b981" }}>${(reportData.revenue?.combined || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Transaction History */}
                  {activeTab === "transactions" && transactionData && (
                    <div>
                      <h4 style={{ marginBottom: "12px" }}>💳 Transaction History</h4>
                      <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "16px" }}>
                        Total Transactions: {transactionData.total} | Generated: {new Date(transactionData.generatedAt).toLocaleString()}
                      </p>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ background: "#f1f5f9" }}>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Type</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Description</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Status</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactionData.transactions?.slice(0, 10).map((tx, idx) => (
                            <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                              <td style={{ padding: "8px", fontSize: "12px" }}>
                                <span style={{ 
                                  padding: "4px 8px", 
                                  borderRadius: "4px",
                                  background: tx.type === "booking" ? "#dbeafe" : tx.type === "payment" ? "#dcfce7" : "#fef3c7",
                                  color: tx.type === "booking" ? "#1d4ed8" : tx.type === "payment" ? "#15803d" : "#b45309",
                                  fontSize: "11px",
                                }}>
                                  {tx.type}
                                </span>
                              </td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{tx.description}</td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{tx.status}</td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{new Date(tx.transactionDate).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* User Activity */}
                  {activeTab === "activity" && activityData && (
                    <div>
                      <h4 style={{ marginBottom: "12px" }}>👤 User Activity Log</h4>
                      <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "16px" }}>
                        Period: Last {activityData.period?.days} days | Total Activities: {activityData.total}
                      </p>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ background: "#f1f5f9" }}>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>User</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Activity</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Description</th>
                            <th style={{ padding: "8px", textAlign: "left", fontSize: "12px" }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activityData.activities?.slice(0, 10).map((activity, idx) => (
                            <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{activity.fullName}</td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>
                                <span style={{ 
                                  padding: "4px 8px", 
                                  borderRadius: "4px",
                                  background: activity.activityType === "Made Payment" ? "#dcfce7" : activity.activityType === "Created Booking" ? "#dbeafe" : "#fef3c7",
                                  color: activity.activityType === "Made Payment" ? "#15803d" : activity.activityType === "Created Booking" ? "#1d4ed8" : "#b45309",
                                  fontSize: "11px",
                                }}>
                                  {activity.activityType}
                                </span>
                              </td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{activity.description}</td>
                              <td style={{ padding: "8px", fontSize: "12px" }}>{new Date(activity.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Charts Data */}
                  {activeTab === "charts" && chartData && (
                    <div>
                      <h4 style={{ marginBottom: "12px" }}>📉 Chart Data for Visualization</h4>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                        {chartData.charts?.requestsByStatus && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Requests by Status</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.requestsByStatus.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#f1f5f9", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.requestsByStatus.data[idx]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {chartData.charts?.bookingsByStatus && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Bookings by Status</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.bookingsByStatus.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#f1f5f9", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.bookingsByStatus.data[idx]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {chartData.charts?.usersByDisability && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Users by Disability Type</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.usersByDisability.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#f1f5f9", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.usersByDisability.data[idx]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {chartData.charts?.servicesByCategory && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Services by Category</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.servicesByCategory.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#f1f5f9", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.servicesByCategory.data[idx]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {chartData.charts?.requestsTrend && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Monthly Requests Trend</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.requestsTrend.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#dbeafe", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.requestsTrend.data[idx]}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {chartData.charts?.paymentsByMethod && (
                          <div style={{ background: "white", padding: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                            <h5 style={{ marginBottom: "8px" }}>Payments by Method</h5>
                            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {chartData.charts.paymentsByMethod.labels.map((label, idx) => (
                                <span key={idx} style={{ 
                                  padding: "4px 8px", 
                                  background: "#dcfce7", 
                                  borderRadius: "4px",
                                  fontSize: "11px",
                                }}>
                                  {label}: {chartData.charts.paymentsByMethod.data[idx]} (${chartData.charts.paymentsByMethod.amounts[idx]})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="table-card">
              <h3>📋 All Requests</h3>
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        No requests available.
                      </td>
                    </tr>
                  ) : (
                    requests.map((request) => (
                      <tr key={request.id}>
                        <td>{request.fullName}</td>
                        <td>{request.subject}</td>
                        <td style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {request.message}
                        </td>
                        <td>
                          <StatusBadge status={request.status} size="small" />
                        </td>
                        <td>
                          <select
                            value={request.status}
                            onChange={(e) => updateStatus(request.id, e.target.value)}
                            style={{
                              padding: "6px 8px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              fontSize: "12px",
                            }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Review">In Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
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

export default AdminDashboard;