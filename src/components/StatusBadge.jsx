import PropTypes from "prop-types";

function StatusBadge({ status, size = "medium" }) {
  const statusConfig = {
    Pending: { color: "#f59e0b", icon: "⏳", label: "Pending" },
    "In Review": { color: "#3b82f6", icon: "👀", label: "In Review" },
    Approved: { color: "#10b981", icon: "✅", label: "Approved" },
    Completed: { color: "#8b5cf6", icon: "🎉", label: "Completed" },
    Rejected: { color: "#ef4444", icon: "❌", label: "Rejected" },
  };

  const config = statusConfig[status] || statusConfig["Pending"];

  const sizeStyles = {
    small: { padding: "4px 8px", fontSize: "12px" },
    medium: { padding: "8px 12px", fontSize: "14px" },
    large: { padding: "12px 16px", fontSize: "16px" },
  };

  return (
    <span
      className="status-badge"
      style={{
        backgroundColor: config.color,
        color: "#fff",
        borderRadius: "20px",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontWeight: 600,
        ...sizeStyles[size],
      }}
    >
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  size: PropTypes.oneOf(["small", "medium", "large"]),
};

export default StatusBadge;
