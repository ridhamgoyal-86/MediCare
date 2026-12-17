import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useHospital } from "../context/HospitalContext";
import { AddConsultationModal } from "../components/medical/AddConsultationModal";
import { MedicalHistoryTimeline } from "../components/medical/MedicalHistoryTimeline";
import { PrintablePrescriptionModal } from "../components/common/PrintablePrescriptionModal";
import { DoctorDetailsModal } from "../components/common/DoctorDetailsModal";
import { DoctorAvatar } from "../components/common/DoctorAvatar";
import {
  IconStethoscope,
  IconCalendar,
  IconFileText,
  IconCheck,
  IconX,
  IconClock,
  IconPlus,
  IconHistory,
  IconSearch,
  IconPrinter,
  IconUsers,
  IconRefresh
} from "../components/common/Icons";

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const {
    doctors,
    appointments,
    updateAppointment,
    cancelAppointment,
    addPrescription,
    prescriptions,
    patients,
    medicalRecords
  } = useHospital();

  // Determine default doctor from authenticated user or fallback
  const defaultDoc =
    doctors.find((d) => d.id === user?.id || d.email?.toLowerCase() === (user?.email || "").toLowerCase()) ||
    doctors.find((d) => d.name?.toLowerCase() === (user?.name || "").toLowerCase()) ||
    doctors[0];

  const [selectedDoctorId, setSelectedDoctorId] = useState(defaultDoc?.id || "DOC-2001");

  // Keep selected doctor in sync if logged-in user changes
  useEffect(() => {
    if (user?.id && doctors.some((d) => d.id === user.id)) {
      setSelectedDoctorId(user.id);
    }
  }, [user?.id, doctors]);

  const currentDocObj = doctors.find((d) => d.id === selectedDoctorId) || defaultDoc || doctors[0];
  const docName = currentDocObj?.name || user?.name || "Dr. Sarah Jenkins";

  // Active Tab
  const [activeTab, setActiveTab] = useState("appointments");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Modals state
  const [showRxModal, setShowRxModal] = useState(false);
  const [consultModalApt, setConsultModalApt] = useState(null);
  const [viewHistoryPatient, setViewHistoryPatient] = useState(null);
  const [viewPrintableRx, setViewPrintableRx] = useState(null);
  const [showDocDossier, setShowDocDossier] = useState(false);

  // Prescription Form State
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || "");
  const [medication, setMedication] = useState("Lisinopril 10mg");
  const [dosage, setDosage] = useState("1 tablet once daily");
  const [frequency, setFrequency] = useState("Morning after breakfast");
  const [duration, setDuration] = useState("30 Days");
  const [rxDiagnosis, setRxDiagnosis] = useState("General Clinical Care");
  const [notes, setNotes] = useState("Drink plenty of water, monitor resting blood pressure.");
  const [followUp, setFollowUp] = useState("In 2 Weeks");

  // Filter doctor's appointments using robust doctorId and doctorName matching
  const doctorAppointments = appointments.filter((apt) => {
    // 1. Direct doctorId match
    if (currentDocObj?.id && apt.doctorId === currentDocObj.id) return true;
    if (user?.id && apt.doctorId === user.id) return true;

    // 2. Doctor name match (case-insensitive normalized)
    const targetNames = [
      currentDocObj?.name,
      user?.name,
      docName
    ].filter(Boolean).map((n) => n.toLowerCase().trim());

    const aptDocName = (apt.doctorName || "").toLowerCase().trim();
    if (aptDocName && targetNames.some((t) => aptDocName === t || aptDocName.includes(t) || t.includes(aptDocName))) {
      return true;
    }

    return false;
  });

  // Unique assigned patients count from appointments
  const uniquePatientIds = new Set(
    doctorAppointments.map((a) => a.patientId || a.patientName).filter(Boolean)
  );
  const assignedPatientsCount = uniquePatientIds.size || doctorAppointments.length;

  const pendingApts = doctorAppointments.filter(
    (a) => a.status === "Scheduled" || a.status === "Confirmed" || a.status === "Pending"
  );
  const completedApts = doctorAppointments.filter((a) => a.status === "Completed");

  const filteredAppointments = doctorAppointments
    .filter((a) => {
      if (statusFilter === "All") return true;
      if (statusFilter === "Awaiting") {
        return a.status === "Scheduled" || a.status === "Confirmed" || a.status === "Pending";
      }
      return a.status === statusFilter;
    })
    .filter((a) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        (a.patientName && a.patientName.toLowerCase().includes(q)) ||
        (a.reason && a.reason.toLowerCase().includes(q)) ||
        (a.notes && a.notes.toLowerCase().includes(q)) ||
        (a.id && a.id.toLowerCase().includes(q)) ||
        (a.patientId && a.patientId.toLowerCase().includes(q)) ||
        (a.type && a.type.toLowerCase().includes(q))
      );
    });

  const doctorPrescriptions = prescriptions.filter((rx) => {
    if (currentDocObj?.id && rx.doctorId === currentDocObj.id) return true;
    if (user?.id && rx.doctorId === user.id) return true;

    const targetNames = [currentDocObj?.name, user?.name, docName].filter(Boolean).map((n) => n.toLowerCase().trim());
    const rxDocName = (rx.doctorName || "").toLowerCase().trim();
    return rxDocName && targetNames.some((t) => rxDocName === t || rxDocName.includes(t) || t.includes(rxDocName));
  });

  const handleCreatePrescriptionSubmit = (e) => {
    e.preventDefault();
    const patientObj = patients.find((p) => p.id === selectedPatientId) || patients[0];

    const newRx = addPrescription({
      patientId: patientObj?.id || "PAT-1001",
      patientName: patientObj?.name || "Marcus Vance",
      doctorId: currentDocObj?.id || "DOC-2001",
      doctorName: docName,
      doctorSpecialty: currentDocObj?.specialization || user?.specialty || "Specialist",
      diagnosis: rxDiagnosis,
      medications: [
        {
          name: medication,
          dosage,
          frequency,
          duration,
          instructions: notes
        }
      ],
      notes,
      followUpDate: followUp,
      status: "Active"
    });

    setShowRxModal(false);
    setViewPrintableRx(newRx);
  };

  return (
    <div className="space-y-6">
      {/* 1. DOCTOR PROFILE BANNER & ACTION HEADER */}
      <div
        className="card"
        style={{
          padding: "1.5rem 1.75rem",
          borderLeft: `4px solid ${currentDocObj?.status === "Active" ? "var(--success-color)" : "var(--warning-color)"}`,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.25rem",
          boxShadow: "var(--card-shadow)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", minWidth: 0 }}>
          <DoctorAvatar doctor={currentDocObj} size={64} showStatus />

          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
                {docName}
              </h2>
              <span
                className={`badge ${currentDocObj?.status === "Active" ? "badge-success" : "badge-warning"}`}
                style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem" }}
              >
                ● {currentDocObj?.status === "Active" ? "On Duty" : "On Leave"}
              </span>
            </div>

            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.25rem", fontWeight: "600" }}>
              {currentDocObj?.specialization || "Clinical Specialist"} • Department of {currentDocObj?.department || "General Medicine"}
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.35rem", fontSize: "0.775rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
              <span>🎓 {currentDocObj?.qualification || "MD, MBBS"}</span>
              <span>•</span>
              <span>💵 Consultation Fee: <strong style={{ color: "var(--text-main)" }}>${currentDocObj?.consultationFee || 150}</strong></span>
              <span>•</span>
              <span>🕒 {currentDocObj?.availability || "Mon-Fri: 09:00 AM - 05:00 PM"}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem" }}>
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase" }}>
                Active Physician Roster:
              </span>
              <select
                value={currentDocObj?.id || ""}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="form-control"
                style={{ padding: "0.2rem 0.6rem", fontSize: "0.78rem", height: "auto", width: "auto", minWidth: "220px", display: "inline-block" }}
                title="Switch doctor roster view"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department || d.specialization}) {d.status === "On Leave" ? "— On Leave" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons: Cleanly aligned with matching dimensions */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={() => setShowDocDossier(true)}
            className="btn btn-secondary"
            style={{ minHeight: "40px", padding: "0.45rem 1rem", fontSize: "0.85rem", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
            title="View physician profile dossier"
          >
            <IconStethoscope className="w-4 h-4" />
            Profile Dossier
          </button>

          <button
            onClick={() => setShowRxModal(true)}
            className="btn btn-primary"
            style={{ minHeight: "40px", padding: "0.45rem 1.15rem", fontSize: "0.85rem", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}
            title="Issue digital prescription for a patient"
          >
            <IconPlus className="w-4 h-4" />
            Issue Prescription
          </button>
        </div>
      </div>

      {/* 2. BALANCED DASHBOARD STATISTICS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem" }}>
        {/* Card 1: Assigned Patients */}
        <div className="stat-card" style={{ padding: "1.35rem 1.5rem", minHeight: "125px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span className="stat-title" style={{ fontSize: "0.85rem", fontWeight: "600" }}>Assigned Patients</span>
            <div className="stat-value" style={{ color: "var(--brand-primary)", fontSize: "2rem", fontWeight: "800", margin: "0.2rem 0" }}>
              {assignedPatientsCount}
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total roster appointments</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--brand-primary-light)", color: "var(--brand-primary)", width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconUsers className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Awaiting Consultation */}
        <div className="stat-card" style={{ padding: "1.35rem 1.5rem", minHeight: "125px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span className="stat-title" style={{ fontSize: "0.85rem", fontWeight: "600" }}>Awaiting Consultation</span>
            <div className="stat-value" style={{ color: "var(--warning-color)", fontSize: "2rem", fontWeight: "800", margin: "0.2rem 0" }}>
              {pendingApts.length}
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Scheduled & confirmed queue</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--warning-light)", color: "var(--warning-color)", width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconClock className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Completed Consultations */}
        <div className="stat-card" style={{ padding: "1.35rem 1.5rem", minHeight: "125px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span className="stat-title" style={{ fontSize: "0.85rem", fontWeight: "600" }}>Completed Consultations</span>
            <div className="stat-value" style={{ color: "var(--success-color)", fontSize: "2rem", fontWeight: "800", margin: "0.2rem 0" }}>
              {completedApts.length}
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Synchronized with patient EHR</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--success-light)", color: "var(--success-color)", width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. PATIENT QUEUE TOOLBAR & CONTROLS */}
      <div className="card" style={{ padding: "0.85rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        {/* Navigation Tabs */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            onClick={() => setActiveTab("appointments")}
            className={`btn ${activeTab === "appointments" ? "btn-primary" : "btn-secondary"} btn-sm`}
            style={{ fontWeight: "600", fontSize: "0.8rem", padding: "0.4rem 0.85rem" }}
          >
            <IconCalendar className="w-4 h-4" /> Patient Queue ({doctorAppointments.length})
          </button>
          <button
            onClick={() => setActiveTab("prescriptions")}
            className={`btn ${activeTab === "prescriptions" ? "btn-primary" : "btn-secondary"} btn-sm`}
            style={{ fontWeight: "600", fontSize: "0.8rem", padding: "0.4rem 0.85rem" }}
          >
            <IconFileText className="w-4 h-4" /> Issued Prescriptions ({doctorPrescriptions.length})
          </button>
        </div>

        {/* Toolbar: Status Filters & Search Bar */}
        {activeTab === "appointments" && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
              {["All", "Scheduled", "Confirmed", "Completed", "Cancelled"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`btn ${statusFilter === st ? "btn-primary" : "btn-secondary"} btn-sm`}
                  style={{ fontSize: "0.75rem", padding: "0.3rem 0.65rem", fontWeight: "600" }}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="search-input-wrapper" style={{ minWidth: "220px", maxWidth: "260px" }}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search patient or symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.65rem 0.35rem 2.1rem" }}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)", fontSize: "0.75rem" }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. TAB 1: CONSULTATION SCHEDULE TABLE */}
      {activeTab === "appointments" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1.1rem 1.35rem", borderBottom: "1px solid var(--border-main)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <IconCalendar className="w-5 h-5 text-emerald-500" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Active Consultation Schedule</h3>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="badge badge-info">{pendingApts.length} Awaiting Care</span>
              <span className="badge badge-success">{completedApts.length} Completed</span>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="custom-table" style={{ width: "100%", tableLayout: "auto" }}>
              <thead>
                <tr>
                  <th style={{ width: "15%", minWidth: "120px" }}>Schedule</th>
                  <th style={{ width: "25%", minWidth: "180px" }}>Patient Details</th>
                  <th style={{ width: "30%", minWidth: "200px" }}>Reason / Symptoms</th>
                  <th style={{ width: "12%", minWidth: "100px" }}>Status</th>
                  <th style={{ width: "18%", minWidth: "160px" }}>Clinical Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "3.5rem 1.5rem", color: "var(--text-muted)" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem" }}>
                        <span style={{ fontSize: "2rem" }}>📋</span>
                        <div style={{ fontWeight: "700", fontSize: "1rem", color: "var(--text-main)" }}>No Consultations Found</div>
                        <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", maxWidth: "380px", margin: 0 }}>
                          {doctorAppointments.length === 0
                            ? `There are currently no scheduled appointments on file for Dr. ${currentDocObj?.name?.replace(/^Dr\.\s*/i, "") || "this physician"}.`
                            : `No appointments match status filter "${statusFilter}"${searchTerm ? ` and query "${searchTerm}"` : ""}.`}
                        </p>
                        {doctorAppointments.length > 0 && (statusFilter !== "All" || searchTerm) && (
                          <button
                            onClick={() => { setStatusFilter("All"); setSearchTerm(""); }}
                            className="btn btn-secondary btn-sm"
                            style={{ marginTop: "0.5rem", fontSize: "0.75rem" }}
                          >
                            <IconRefresh className="w-3.5 h-3.5" /> Reset Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((apt) => (
                    <tr key={apt.id}>
                      {/* Schedule */}
                      <td style={{ fontSize: "0.825rem" }}>
                        <div style={{ fontWeight: "700", color: "var(--brand-primary)" }}>{apt.time}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "0.15rem" }}>{apt.date}</div>
                      </td>

                      {/* Patient Details */}
                      <td>
                        <div style={{ fontWeight: "700", color: "var(--text-main)" }}>{apt.patientName}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginTop: "0.2rem" }}>
                          <span className="badge badge-info" style={{ fontSize: "0.7rem", fontFamily: "monospace", padding: "0.15rem 0.4rem" }}>
                            {apt.patientId || "PAT-1001"}
                          </span>
                        </div>
                      </td>

                      {/* Reason / Symptoms */}
                      <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        <div>{apt.reason || apt.type || "Routine Consultation"}</div>
                        {apt.notes && (
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.2rem", fontStyle: "italic" }}>
                            Note: {apt.notes}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td>
                        <span
                          className={`badge ${
                            apt.status === "Completed"
                              ? "badge-success"
                              : apt.status === "Cancelled"
                              ? "badge-danger"
                              : apt.status === "Confirmed"
                              ? "badge-info"
                              : "badge-warning"
                          }`}
                          style={{ fontSize: "0.75rem", padding: "0.25rem 0.55rem" }}
                        >
                          {apt.status}
                        </span>
                      </td>

                      {/* Clinical Actions */}
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
                          {/* Complete & Record EHR Button */}
                          {(apt.status === "Scheduled" || apt.status === "Confirmed") && (
                            <>
                              <button
                                onClick={() => setConsultModalApt(apt)}
                                className="btn btn-success btn-sm"
                                style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                                title="Complete consultation & record clinical notes in EHR"
                              >
                                <IconCheck className="w-3.5 h-3.5" /> Complete
                              </button>

                              <button
                                onClick={() => cancelAppointment(apt.id, "Cancelled by physician")}
                                className="btn btn-danger btn-sm"
                                style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}
                                title="Cancel appointment"
                              >
                                <IconX className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {/* View Patient EHR History */}
                          <button
                            onClick={() => {
                              const found = patients.find((p) => p.id === apt.patientId) || { id: apt.patientId, name: apt.patientName };
                              setViewHistoryPatient(found);
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                            title="View patient's Electronic Health Record (EHR)"
                          >
                            <IconHistory className="w-3.5 h-3.5" /> EHR
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. TAB 2: ISSUED PRESCRIPTIONS */}
      {activeTab === "prescriptions" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1.1rem 1.35rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Digital Prescriptions Authored by {docName}</h3>
              <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", marginTop: "0.2rem", margin: 0 }}>
                Official prescription slips recorded in the hospital pharmacy system
              </p>
            </div>
            <button
              onClick={() => setShowRxModal(true)}
              className="btn btn-primary btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
            >
              <IconPlus className="w-4 h-4" /> Issue New Rx
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th style={{ width: "15%" }}>Rx ID</th>
                  <th style={{ width: "22%" }}>Patient</th>
                  <th style={{ width: "13%" }}>Date</th>
                  <th style={{ width: "22%" }}>Clinical Diagnosis</th>
                  <th style={{ width: "18%" }}>Medications Summary</th>
                  <th style={{ width: "10%" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {doctorPrescriptions.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "3.5rem 1.5rem", color: "var(--text-muted)" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem" }}>
                        <span style={{ fontSize: "2rem" }}>💊</span>
                        <div style={{ fontWeight: "700", fontSize: "1rem", color: "var(--text-main)" }}>No Digital Prescriptions Yet</div>
                        <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", margin: 0 }}>
                          No digital prescriptions have been authored by this physician account yet.
                        </p>
                        <button
                          onClick={() => setShowRxModal(true)}
                          className="btn btn-primary btn-sm"
                          style={{ marginTop: "0.5rem" }}
                        >
                          <IconPlus className="w-3.5 h-3.5" /> Issue First Prescription
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  doctorPrescriptions.map((rx) => (
                    <tr key={rx.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{rx.id}</td>
                      <td>
                        <strong>{rx.patientName}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{rx.patientId}</div>
                      </td>
                      <td style={{ fontSize: "0.825rem" }}>{rx.date}</td>
                      <td style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--text-main)" }}>{rx.diagnosis || "Clinical Care"}</td>
                      <td style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                        {Array.isArray(rx.medications)
                          ? rx.medications.map((m) => `${m.name} (${m.dosage})`).join(", ")
                          : rx.medicine || "Standard Prescription"}
                      </td>
                      <td>
                        <button
                          onClick={() => setViewPrintableRx(rx)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                          title="Print formatted prescription slip"
                        >
                          <IconPrinter className="w-3.5 h-3.5" /> View / Print
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PATIENT EHR HISTORY POPUP MODAL */}
      {viewHistoryPatient && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setViewHistoryPatient(null); }}>
          <div className="modal-box" style={{ maxWidth: "800px", maxHeight: "85vh", overflowY: "auto" }}>
            <button onClick={() => setViewHistoryPatient(null)} className="modal-close-btn" title="Close">
              <IconX className="w-5 h-5" />
            </button>

            <div style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <IconHistory className="w-6 h-6 text-sky-500" />
                <h3 style={{ fontSize: "1.3rem", fontWeight: "800" }}>
                  EHR Medical History: {viewHistoryPatient.name}
                </h3>
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                Patient ID: {viewHistoryPatient.id} • Blood Group: {viewHistoryPatient.bloodGroup || "O+"} • Allergies: {viewHistoryPatient.allergies || "None Reported"}
              </p>
            </div>

            <MedicalHistoryTimeline
              patientId={viewHistoryPatient.id}
              patientName={viewHistoryPatient.name}
              medicalRecords={medicalRecords}
            />
          </div>
        </div>
      )}

      {/* CONSULTATION NOTES ENTRY MODAL */}
      {consultModalApt && (
        <AddConsultationModal
          isOpen={true}
          onClose={() => setConsultModalApt(null)}
          appointment={consultModalApt}
          patient={patients.find((p) => p.id === consultModalApt.patientId)}
        />
      )}

      {/* PRINTABLE RX PREVIEW MODAL */}
      {viewPrintableRx && (
        <PrintablePrescriptionModal
          isOpen={true}
          onClose={() => setViewPrintableRx(null)}
          prescription={viewPrintableRx}
        />
      )}

      {/* ISSUE DIGITAL PRESCRIPTION MODAL */}
      {showRxModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowRxModal(false); }}>
          <div className="modal-box" style={{ maxWidth: "580px" }}>
            <button onClick={() => setShowRxModal(false)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>

            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconFileText className="w-5 h-5 text-emerald-500" /> Issue Digital Prescription
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
              Physician: <strong>{docName}</strong> ({currentDocObj?.specialization || "Specialist"})
            </p>

            <form onSubmit={handleCreatePrescriptionSubmit} className="space-y-3">
              <div className="form-group">
                <label className="form-label">Select Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="form-control"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) - {p.gender}, {p.age}y
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Diagnosis</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Essential Hypertension & Arrhythmia"
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Medication & Strength</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lisinopril 10mg"
                    value={medication}
                    onChange={(e) => setMedication(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Dosage</label>
                  <input
                    type="text"
                    required
                    placeholder="1 tablet daily"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Frequency / Timing</label>
                  <input
                    type="text"
                    placeholder="Morning after meals"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Course Duration</label>
                  <input
                    type="text"
                    required
                    placeholder="30 Days"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Advice & Patient Instructions</label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="form-control"
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Follow-up Recommendation</label>
                <input
                  type="text"
                  placeholder="e.g. In 2 Weeks / After 30 Days"
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
                <button type="button" onClick={() => setShowRxModal(false)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Issue & Preview Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PHYSICIAN PROFILE DOSSIER MODAL */}
      {showDocDossier && (
        <DoctorDetailsModal
          doctor={currentDocObj}
          isOpen={showDocDossier}
          onClose={() => setShowDocDossier(false)}
        />
      )}
    </div>
  );
};
