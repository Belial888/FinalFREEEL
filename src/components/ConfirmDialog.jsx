/**
 * ConfirmDialog Component - Confirmation modal for destructive actions
 */
function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, isDangerous = false }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal-buttons">
          <button className="modal-btn modal-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            className={`modal-btn ${isDangerous ? "modal-danger" : "modal-primary"}`}
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
