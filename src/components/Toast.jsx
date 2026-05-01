import { useState, useEffect } from "react";

/**
 * Toast Component - Displays temporary notifications
 */
function Toast({ message, type = "info", duration = 3000, onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const toastClass = `toast toast-${type}`;

  return <div className={toastClass}>{message}</div>;
}

export default Toast;
