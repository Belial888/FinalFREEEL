import PropTypes from "prop-types";

function RequestTimeline({ request }) {
  const statusHistory = [
    { status: "Pending", date: request.createdAt, icon: "📝" },
    ...(request.status !== "Pending"
      ? [{ status: request.status, date: request.updatedAt, icon: "✅" }]
      : []),
  ];

  const getStatusColor = (status) => {
    const colors = {
      Pending: "#f59e0b",
      "In Review": "#3b82f6",
      Approved: "#10b981",
      Completed: "#8b5cf6",
      Rejected: "#ef4444",
    };
    return colors[status] || "#64748b";
  };

  return (
    <div className="timeline">
      <h4 style={{ marginBottom: "20px", color: "#0f172a" }}>Status Timeline</h4>
      {statusHistory.map((entry, index) => (
        <div key={index} className="timeline-item">
          <div className="timeline-marker">
            <div
              className="timeline-dot"
              style={{ backgroundColor: getStatusColor(entry.status) }}
            >
              {entry.icon}
            </div>
            {index < statusHistory.length - 1 && <div className="timeline-line"></div>}
          </div>
          <div className="timeline-content">
            <p className="timeline-status">{entry.status}</p>
            <p className="timeline-date">
              {new Date(entry.date).toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

RequestTimeline.propTypes = {
  request: PropTypes.shape({
    createdAt: PropTypes.string,
    updatedAt: PropTypes.string,
    status: PropTypes.string,
  }).isRequired,
};

export default RequestTimeline;
