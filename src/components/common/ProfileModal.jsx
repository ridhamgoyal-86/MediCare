import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import {
  IconUserCheck,
  IconX,
  IconMail,
  IconPhone,
  IconShield,
  IconCheck
} from "./Icons";

export const ProfileModal = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useHospital();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "+1 (555) 234-5678");
  const [address, setAddress] = useState(user?.address || "Springfield Healthcare District");
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact || "Eleanor Vance - +1 (555) 998-1122");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || "O+");
  const [bio, setBio] = useState(user?.bio || "");

  const isDoctorUser = (user?.role || "").toLowerCase() === "doctor";

  if (!isOpen || !user) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isDoctorUser) return;
    updateProfile({
      name,
      phone,
      address,
      emergencyContact,
      bloodGroup,
      bio
    });
    addToast("Profile details updated successfully.", "success", "Profile Saved");
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth: "560px" }}>
        <button onClick={onClose} className="modal-close-btn" title="Close">
          <IconX className="w-5 h-5" />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
          <img
            src={user.avatar || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200"}
            alt={user.name}
            style={{ width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover", border: "3px solid var(--brand-primary)" }}
          />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <h3 style={{ fontSize: "1.3rem", fontWeight: "800" }}>{user.name}</h3>
              <span className="badge badge-info">{user.role}</span>
            </div>
            <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
              {user.title || user.specialty || `${user.role} Account`} • {user.email}
            </p>
          </div>
        </div>

        {isDoctorUser && (
          <div style={{ background: "rgba(2, 132, 199, 0.08)", border: "1px solid rgba(2, 132, 199, 0.2)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", fontSize: "0.8rem", color: "var(--brand-primary)", marginBottom: "1rem" }}>
            🔒 Doctor profiles are view-only. Credentials and account details cannot be modified via this interface.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                required
                disabled={isDoctorUser}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-control"
                style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                required
                disabled={isDoctorUser}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-control"
                style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Account Role</label>
              <input
                type="text"
                disabled
                value={user.role}
                className="form-control"
                style={{ background: "var(--bg-surface-subtle)", opacity: 0.8 }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Blood Group</label>
              <select
                disabled={isDoctorUser}
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="form-control"
                style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
              >
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Residential Address</label>
            <input
              type="text"
              disabled={isDoctorUser}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="form-control"
              placeholder="Full physical address"
              style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Emergency Contact Info</label>
            <input
              type="text"
              disabled={isDoctorUser}
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              className="form-control"
              placeholder="Name, relationship & phone"
              style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Professional / Personal Bio</label>
            <textarea
              rows="3"
              disabled={isDoctorUser}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="form-control"
              placeholder="Short bio or clinical notes..."
              style={isDoctorUser ? { background: "var(--bg-surface-subtle)", opacity: 0.85 } : {}}
            ></textarea>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
            {isDoctorUser ? (
              <button type="button" onClick={onClose} className="btn btn-secondary btn-md">
                Close
              </button>
            ) : (
              <>
                <button type="button" onClick={onClose} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  <IconCheck className="w-4 h-4" /> Save Profile
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
