import React from "react";
import { useAuth } from "../../context/AuthContext";
import { DoctorAvatar } from "./DoctorAvatar";
import {
  IconX,
  IconStethoscope,
  IconCalendar,
  IconPhone,
  IconMail
} from "./Icons";

/**
 * DoctorDetailsModal
 * Displays comprehensive physician information dossier.
 * "Edit Profile" action is completely removed from all doctor profile popups.
 * Users see physician qualifications, experience, schedule, contact, bio, and Close/Book actions.
 */
export const DoctorDetailsModal = ({ doctor, isOpen, onClose, onBook }) => {
  const { user } = useAuth();

  if (!isOpen || !doctor) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-box" style={{ maxWidth: "580px", padding: "1.75rem" }}>
        {/* Close Top Button */}
        <button
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close Doctor Dossier"
          title="Close"
        >
          <IconX className="w-5 h-5" />
        </button>

        {/* Doctor Header Section */}
        <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", marginBottom: "1.5rem" }}>
          <DoctorAvatar doctor={doctor} size={72} showStatus />

          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ fontSize: "1.35rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
              {doctor.name}
            </h3>
            <p style={{ fontSize: "0.875rem", fontWeight: "600", color: "var(--brand-primary)", marginTop: "0.2rem", margin: "0.2rem 0 0.4rem 0" }}>
              {doctor.specialization} • Dept. of {doctor.department || "Medicine"}
            </p>
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", alignItems: "center" }}>
              <span className={`badge ${doctor.status === "Active" ? "badge-success" : "badge-warning"}`}>
                ● {doctor.status || "Active"}
              </span>
              <span className="badge badge-info" style={{ fontWeight: "700" }}>
                ${doctor.consultationFee || 150} Consultation
              </span>
            </div>
          </div>
        </div>

        {/* Doctor Dossier Details Grid */}
        <div
          style={{
            background: "var(--bg-surface-subtle)",
            padding: "1.25rem",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-main)",
            marginBottom: "1.5rem",
            fontSize: "0.85rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem"
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700" }}>
                Qualifications
              </span>
              <span style={{ fontWeight: "600", color: "var(--text-main)" }}>
                {doctor.qualification || "MD, MBBS"}
              </span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700" }}>
                Clinical Experience
              </span>
              <span style={{ fontWeight: "600", color: "var(--text-main)" }}>
                {doctor.experience || "10+ Years"}
              </span>
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--border-main)", paddingTop: "0.6rem" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700" }}>
              Consultation Schedule
            </span>
            <span style={{ fontWeight: "600", color: "var(--text-main)" }}>
              🕒 {doctor.availability || "Mon-Fri: 09:00 AM - 05:00 PM"}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", borderTop: "1px solid var(--border-main)", paddingTop: "0.6rem" }}>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700" }}>
                Email Address
              </span>
              <span style={{ color: "var(--text-secondary)", wordBreak: "break-all" }}>
                {doctor.email || "physician@medicare.com"}
              </span>
            </div>
            <div>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700" }}>
                Hospital Extension
              </span>
              <span style={{ color: "var(--text-secondary)" }}>
                {doctor.phone || "+1 (555) 012-3456"}
              </span>
            </div>
          </div>

          {doctor.bio && (
            <div style={{ borderTop: "1px dashed var(--border-main)", paddingTop: "0.6rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", textTransform: "uppercase", fontWeight: "700", marginBottom: "0.2rem" }}>
                Physician Biography
              </span>
              <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                {doctor.bio}
              </p>
            </div>
          )}
        </div>

        {/* Modal Action Buttons */}
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          {/* Patient Booking Shortcut if available */}
          {onBook && doctor.status === "Active" && (
            <button
              onClick={() => {
                onClose();
                onBook(doctor);
              }}
              className="btn btn-primary btn-md"
              style={{ fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
            >
              <IconCalendar className="w-4 h-4" /> Book Appointment
            </button>
          )}

          <button
            onClick={onClose}
            className="btn btn-secondary btn-md"
            style={{ fontWeight: "600" }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
