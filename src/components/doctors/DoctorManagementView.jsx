import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import { DoctorDetailsModal } from "../common/DoctorDetailsModal";
import { DoctorAvatar } from "../common/DoctorAvatar";
import {
  IconStethoscope,
  IconPlus,
  IconSearch,
  IconClock,
  IconPhone,
  IconMail,
  IconCalendar,
  IconCheck,
  IconX,
  IconFilter
} from "../common/Icons";

export const DoctorManagementView = () => {
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toLowerCase() === "admin";
  const {
    doctors,
    appointments,
    addDoctor
  } = useHospital();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'

  // Modals state
  const [viewDossierDoctor, setViewDossierDoctor] = useState(null);
  const [showDoctorModal, setShowDoctorModal] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [specialization, setSpecialization] = useState("Cardiology");
  const [department, setDepartment] = useState("Cardiology");
  const [qualification, setQualification] = useState("MBBS, MD");
  const [phone, setPhone] = useState("+1 (555) 019-2831");
  const [email, setEmail] = useState("");
  const [experience, setExperience] = useState("10 Years");
  const [consultationFee, setConsultationFee] = useState("150");
  const [availability, setAvailability] = useState("Mon, Wed, Fri (09:00 AM - 04:00 PM)");
  const [status, setStatus] = useState("Active");
  const [bio, setBio] = useState("");
  const [formError, setFormError] = useState("");

  const handleOpenAdd = () => {
    setName("");
    setSpecialization("Interventional Cardiology");
    setDepartment("Cardiology");
    setQualification("MBBS, MD (Cardiology), FACC");
    setPhone("+1 (555) 019-2831");
    setEmail("");
    setExperience("12 Years");
    setConsultationFee("150");
    setAvailability("Mon, Wed, Fri (09:00 AM - 04:00 PM)");
    setStatus("Active");
    setBio("");
    setFormError("");
    setShowDoctorModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Doctor's full name is required.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setFormError("Please provide a valid professional email address.");
      return;
    }

    const payload = {
      name: name.startsWith("Dr.") ? name : `Dr. ${name}`,
      specialization,
      department,
      qualification,
      phone,
      email,
      experience,
      consultationFee: Number(consultationFee) || 150,
      availability,
      status,
      bio,
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=250"
    };

    addDoctor(payload);
    setShowDoctorModal(false);
  };

  // Filter & Sort
  let filtered = doctors.filter((d) => {
    const matchesSearch =
      searchTerm === "" ||
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept =
      specialtyFilter === "All" ||
      d.department === specialtyFilter ||
      d.specialization?.includes(specialtyFilter);

    const matchesStatus = statusFilter === "All" || d.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  if (sortBy === "fee-low") {
    filtered.sort((a, b) => (a.consultationFee || 0) - (b.consultationFee || 0));
  } else if (sortBy === "fee-high") {
    filtered.sort((a, b) => (b.consultationFee || 0) - (a.consultationFee || 0));
  } else if (sortBy === "experience") {
    filtered.sort((a, b) => parseInt(b.experience || 0) - parseInt(a.experience || 0));
  } else if (sortBy === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  const activeCount = doctors.filter((d) => d.status === "Active").length;
  const onLeaveCount = doctors.filter((d) => d.status === "On Leave").length;

  return (
    <div className="space-y-6">
      {/* 1. HEADER SECTION */}
      <div className="card" style={{ padding: "1.5rem 1.75rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="badge badge-info" style={{ fontSize: "0.75rem" }}>Hospital Medical Staff</span>
          </div>
          <h2 style={{ fontSize: "1.6rem", fontWeight: "800", color: "var(--text-main)", margin: "0.2rem 0" }}>
            Specialist Physicians & Consultants
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>
            Manage physician credentials, active duty shifts, consultation fees, and clinical specialties.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <span className="badge badge-success">{activeCount} On Duty</span>
            <span className="badge badge-warning">{onLeaveCount} On Leave</span>
            <span className="badge badge-info">{doctors.length} Total Specialists</span>
          </div>

          <button
            onClick={handleOpenAdd}
            className="btn btn-primary btn-md"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: "600" }}
          >
            <IconPlus className="w-4 h-4" /> Add Specialist Doctor
          </button>
        </div>
      </div>

      {/* 2. CONTROLS TOOLBAR: Search, Filters, View Mode */}
      <div className="card" style={{ padding: "1rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", flex: 1 }}>
          <div className="search-input-wrapper" style={{ minWidth: "240px", maxWidth: "340px", flex: 1 }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by physician name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ fontSize: "0.85rem", padding: "0.4rem 0.65rem 0.4rem 2.2rem" }}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="form-control"
            style={{ width: "auto", fontSize: "0.85rem", padding: "0.4rem 0.75rem" }}
          >
            <option value="All">All Departments</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Dermatology">Dermatology</option>
            <option value="General Medicine">General Medicine</option>
            <option value="Emergency">Emergency Trauma</option>
            <option value="Radiology">Radiology</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-control"
            style={{ width: "auto", fontSize: "0.85rem", padding: "0.4rem 0.75rem" }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active / On Duty</option>
            <option value="On Leave">On Leave</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-control"
            style={{ width: "auto", fontSize: "0.85rem", padding: "0.4rem 0.75rem" }}
          >
            <option value="default">Sort by Roster Order</option>
            <option value="name">Sort by Name (A-Z)</option>
            <option value="experience">Sort by Experience (High-Low)</option>
            <option value="fee-low">Fee: Lowest First</option>
            <option value="fee-high">Fee: Highest First</option>
          </select>
        </div>

        {/* View Toggle: Grid vs Table */}
        <div style={{ display: "flex", gap: "0.35rem", background: "var(--bg-surface-subtle)", padding: "0.25rem", borderRadius: "var(--radius-sm)" }}>
          <button
            onClick={() => setViewMode("cards")}
            className={`btn ${viewMode === "cards" ? "btn-primary" : "btn-secondary"} btn-sm`}
            style={{ fontSize: "0.75rem", padding: "0.3rem 0.65rem" }}
          >
            Cards
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`btn ${viewMode === "table" ? "btn-primary" : "btn-secondary"} btn-sm`}
            style={{ fontSize: "0.75rem", padding: "0.3rem 0.65rem" }}
          >
            Table
          </button>
        </div>
      </div>

      {/* 3. DOCTORS DISPLAY (Cards or Table) */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3.5rem 1.5rem", color: "var(--text-muted)" }}>
          <span style={{ fontSize: "2.5rem", display: "block", marginBottom: "0.5rem" }}>🩺</span>
          <h3 style={{ fontSize: "1.15rem", fontWeight: "700", color: "var(--text-main)" }}>No Specialists Found</h3>
          <p style={{ fontSize: "0.85rem", maxWidth: "360px", margin: "0.3rem auto 1rem auto" }}>
            No physician matches your search criteria or selected department filter.
          </p>
          <button
            onClick={() => { setSearchTerm(""); setSpecialtyFilter("All"); setStatusFilter("All"); setSortBy("default"); }}
            className="btn btn-secondary btn-sm"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "cards" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem" }}>
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="card"
              style={{
                padding: "1.35rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                borderTop: `4px solid ${doc.status === "Active" ? "var(--brand-primary)" : "var(--warning-color)"}`
              }}
            >
              <div>
                <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start", marginBottom: "0.85rem" }}>
                  <DoctorAvatar doctor={doc} size={56} showStatus />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                      <h4 style={{ fontSize: "1.15rem", fontWeight: "800", color: "#ffffff", margin: 0 }}>
                        {doc.name}
                      </h4>
                      <span className={`badge ${doc.status === "Active" ? "badge-success" : "badge-warning"}`} style={{ fontSize: "0.75rem", fontWeight: "700" }}>
                        ● {doc.status}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.875rem", color: "#67e8f9", fontWeight: "600", marginTop: "0.2rem", margin: 0 }}>
                      {doc.specialization}
                    </p>
                    <span style={{ fontSize: "0.8125rem", color: "#cbd5e1", fontWeight: "500" }}>
                      Dept. of {doc.department}
                    </span>
                  </div>
                </div>

                {/* Details Pills */}
                <div style={{ background: "var(--bg-surface-subtle)", borderRadius: "var(--radius-sm)", padding: "0.75rem 0.95rem", fontSize: "0.875rem", display: "flex", flexDirection: "column", gap: "0.45rem", marginBottom: "1rem", border: "1px solid var(--border-main)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#cbd5e1", fontWeight: "600" }}>Qualification:</span>
                    <span style={{ fontWeight: "700", color: "#ffffff" }}>{doc.qualification || "MD, MBBS"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#cbd5e1", fontWeight: "600" }}>Experience:</span>
                    <span style={{ fontWeight: "700", color: "#ffffff" }}>{doc.experience || "10+ Years"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#cbd5e1", fontWeight: "600" }}>Consultation Fee:</span>
                    <strong style={{ color: "#67e8f9", fontSize: "0.95rem", fontWeight: "800" }}>${doc.consultationFee || 150}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#cbd5e1", fontWeight: "600" }}>Schedule:</span>
                    <span style={{ fontWeight: "600", color: "#ffffff", maxWidth: "160px", textAlign: "right" }}>{doc.availability}</span>
                  </div>
                </div>
              </div>

              {/* Action button: View-only dossier */}
              <div style={{ paddingTop: "0.75rem", borderTop: "1px solid var(--border-main)" }}>
                <button
                  onClick={() => setViewDossierDoctor(doc)}
                  className="btn btn-secondary btn-sm"
                  style={{ width: "100%", fontSize: "0.85rem", padding: "0.55rem 0.85rem", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.45rem", color: "#ffffff", fontWeight: "600" }}
                  title="View Physician Profile Dossier"
                >
                  <IconStethoscope className="w-4 h-4 text-cyan-300" /> View Profile Dossier
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="table-wrapper">
            <table className="custom-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>Physician</th>
                  <th>Specialty & Dept</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <DoctorAvatar doctor={doc} size={40} />
                        <div>
                          <div style={{ fontWeight: "700", color: "#ffffff", fontSize: "0.9375rem" }}>{doc.name}</div>
                          <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>{doc.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: "700", fontSize: "0.9rem", color: "#ffffff" }}>{doc.specialization}</div>
                      <div style={{ fontSize: "0.8rem", color: "#67e8f9" }}>{doc.department}</div>
                    </td>
                    <td><span style={{ color: "#ffffff", fontWeight: "600" }}>{doc.experience}</span></td>
                    <td><strong style={{ color: "#67e8f9", fontWeight: "800" }}>${doc.consultationFee}</strong></td>
                    <td><span style={{ color: "#cbd5e1", fontSize: "0.85rem" }}>{doc.availability}</span></td>
                    <td>
                      <span className={`badge ${doc.status === "Active" ? "badge-success" : "badge-warning"}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setViewDossierDoctor(doc)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: "0.8rem", padding: "0.3rem 0.65rem", color: "#ffffff" }}
                      >
                        Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. REGISTER NEW DOCTOR MODAL */}
      {showDoctorModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowDoctorModal(false); }}>
          <div className="modal-box" style={{ maxWidth: "600px" }}>
            <button onClick={() => setShowDoctorModal(false)} className="modal-close-btn" title="Close">
              <IconX className="w-5 h-5" />
            </button>

            <h3 style={{ fontSize: "1.3rem", fontWeight: "800", marginBottom: "0.25rem" }}>
              Register New Specialist Doctor
            </h3>
            <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
              Enroll a certified physician into the hospital roster.
            </p>

            {formError && (
              <div className="auth-error-banner" style={{ marginBottom: "1rem" }}>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "0.85rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Full Name & Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Catherine Bennett"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Department</label>
                  <select
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      setSpecialization(e.target.value);
                    }}
                    className="form-control"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Emergency">Emergency Trauma</option>
                    <option value="Radiology">Radiology</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "0.85rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Clinical Specialization</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pediatric Cardiology & Arrhythmia"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Qualifications</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MBBS, MD, FACC"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="physician@medicare.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Hospital Phone / Ext</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.85rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Experience</label>
                  <input
                    type="text"
                    placeholder="e.g. 14 Years"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Fee ($)</label>
                  <input
                    type="number"
                    min="20"
                    max="1000"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Duty Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="form-control"
                  >
                    <option value="Active">Active / On Duty</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Weekly Schedule / Hours</label>
                <input
                  type="text"
                  placeholder="e.g. Mon, Wed, Fri (09:00 AM - 04:00 PM)"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Physician Biography</label>
                <textarea
                  rows="2"
                  placeholder="Clinical background, fellowships, and research focus..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
                <button type="button" onClick={() => setShowDoctorModal(false)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  <IconCheck className="w-4 h-4" /> Register Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. VIEW DOCTOR PROFILE DOSSIER (NO EDIT BUTTON) */}
      {viewDossierDoctor && (
        <DoctorDetailsModal
          doctor={viewDossierDoctor}
          isOpen={!!viewDossierDoctor}
          onClose={() => setViewDossierDoctor(null)}
        />
      )}
    </div>
  );
};
