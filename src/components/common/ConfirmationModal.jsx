import React from "react";
import { IconAlertCircle, IconX } from "./Icons";

export const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed with this action?",
  confirmText = "Confirm",
  confirmVariant = "btn-danger",
  warningDetails = null
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth: "480px" }}>
        <button onClick={onClose} className="modal-close-btn" title="Cancel">
          <IconX className="w-5 h-5" />
        </button>

        <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "50%",
            background: "var(--danger-light)",
            color: "var(--danger-color)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>
            <IconAlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--text-main)" }}>{title}</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.35rem", lineHeight: 1.5 }}>
              {message}
            </p>
          </div>
        </div>

        {warningDetails && (
          <div style={{
            background: "var(--warning-light)",
            border: "1px solid var(--warning-color)",
            borderRadius: "var(--radius-sm)",
            padding: "0.85rem",
            marginBottom: "1.25rem",
            fontSize: "0.825rem",
            color: "var(--text-main)"
          }}>
            {warningDetails}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
          <button type="button" onClick={onClose} className="btn btn-secondary btn-md">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`btn ${confirmVariant} btn-md`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
