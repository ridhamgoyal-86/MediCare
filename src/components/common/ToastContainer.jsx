import React, { useEffect } from "react";
import { useHospital } from "../../context/HospitalContext";
import { IconCheck, IconAlertCircle, IconX, IconInfo } from "./Icons";

const ToastItem = ({ toast, onRemove }) => {
  useEffect(() => {
    // Error messages stay visible for 8s to ensure full readability
    // Warnings stay for 6s; standard success and info stay for 4s
    const delay =
      toast.type === "danger"
        ? 8000
        : toast.type === "warning"
        ? 6000
        : 4000;

    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, delay);

    return () => clearTimeout(timer);
  }, [toast.id, toast.type, onRemove]);

  const isSuccess = toast.type === "success";
  const isWarning = toast.type === "warning";
  const isDanger = toast.type === "danger";

  const variantClass = isSuccess
    ? "toast-success"
    : isWarning
    ? "toast-warning"
    : isDanger
    ? "toast-danger"
    : "toast-info";

  return (
    <div className={`toast ${variantClass}`} role="alert">
      <div style={{ marginTop: "2px", flexShrink: 0 }}>
        {isSuccess ? (
          <IconCheck className="w-5 h-5 text-emerald-500" />
        ) : isDanger ? (
          <IconX className="w-5 h-5 text-rose-500" />
        ) : isWarning ? (
          <IconAlertCircle className="w-5 h-5 text-amber-500" />
        ) : (
          <IconInfo className="w-5 h-5 text-sky-500" />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {toast.title && (
          <div style={{ fontWeight: "700", fontSize: "0.875rem", marginBottom: "0.15rem", color: "var(--text-main)" }}>
            {toast.title}
          </div>
        )}
        <div style={{ fontSize: "0.825rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
          {toast.message}
        </div>
      </div>

      <button
        onClick={() => onRemove(toast.id)}
        className="btn-icon"
        style={{
          width: "24px",
          height: "24px",
          minWidth: "24px",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          color: "var(--text-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0
        }}
        aria-label="Dismiss toast"
        title="Dismiss"
      >
        <IconX className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useHospital();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
};




