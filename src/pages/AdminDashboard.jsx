import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useHospital } from "../context/HospitalContext";
import { MedicalHistoryTimeline } from "../components/medical/MedicalHistoryTimeline";
import { PrintableInvoiceModal } from "../components/common/PrintableInvoiceModal";
import { ConfirmationModal } from "../components/common/ConfirmationModal";
import { DoctorManagementView } from "../components/doctors/DoctorManagementView";
import {
  IconUsers,
  IconStethoscope,
  IconCalendar,
  IconDollarSign,
  IconPlus,
  IconTrash,
  IconEdit,
  IconX,
  IconSearch,
  IconShield,
  IconActivity,
  IconHistory,
  IconCheck,
  IconPrinter,
  IconRefresh,
  IconBed
} from "../components/common/Icons";

export const AdminDashboard = () => {
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toLowerCase() === "admin";
  const {
    doctors,
    patients,
    staff,
    appointments,

    billing,
    beds,
    medicalRecords,
    addPatient,
    updatePatient,
    deletePatient,
    addStaff,
    deleteStaff,
    cancelAppointment,
    addBilling,
    updateBillingStatus,
    assignBed,
    dischargeBed,
    resetToDefaultData
  } = useHospital();

  const [activeTab, setActiveTab] = useState("doctors");
  const [searchTerm, setSearchTerm] = useState("");

  // Patient Modals
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [viewPatientHistory, setViewPatientHistory] = useState(null);
  const [editPatient, setEditPatient] = useState(null);
  const [deletePatientTarget, setDeletePatientTarget] = useState(null);

  // Patient Form State
  const [patName, setPatName] = useState("");
  const [patAge, setPatAge] = useState("30");
  const [patDob, setPatDob] = useState("1994-06-15");
  const [patGender, setPatGender] = useState("Female");
  const [patPhone, setPatPhone] = useState("+1 (555) 123-4567");
  const [patEmail, setPatEmail] = useState("");
  const [patBloodGroup, setPatBloodGroup] = useState("O+");
  const [patAddress, setPatAddress] = useState("Springfield Area");
  const [patEmergency, setPatEmergency] = useState("");
  const [patAllergies, setPatAllergies] = useState("None Reported");
  const [patConditions, setPatConditions] = useState("");

  // Staff Modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState("Registered Nurse");
  const [staffDept, setStaffDept] = useState("Emergency");
  const [staffPhone, setStaffPhone] = useState("+1 (555) 999-1234");
  const [staffDeleteTarget, setStaffDeleteTarget] = useState(null);

  // Billing & Print Modals
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedPrintInvoice, setSelectedPrintInvoice] = useState(null);

  // System Reset Confirmation
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Computed Metrics
  const totalRevenue = billing.filter((b) => b.status === "Paid").reduce((acc, b) => acc + (b.total || 0), 0);
  const occupiedBedsCount = beds.filter((b) => b.status === "Occupied").length;
  const occupancyRate = beds.length > 0 ? Math.round((occupiedBedsCount / beds.length) * 100) : 0;

  // Filter Patients
  const filteredPatients = patients.filter((p) =>
    searchTerm === "" ||
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter Staff
  const filteredStaff = staff.filter((s) =>
    searchTerm === "" ||
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // PATIENT ACTIONS
  const handleOpenAddPatient = () => {
    setPatName("");
    setPatAge("32");
    setPatDob("1994-06-15");
    setPatGender("Female");
    setPatPhone("+1 (555) 123-4567");
    setPatEmail("");
    setPatBloodGroup("O+");
    setPatAddress("Springfield Area");
    setPatEmergency("");
    setPatAllergies("None Reported");
    setPatConditions("");
    setShowAddPatientModal(true);
  };

  const handleOpenEditPatient = (pat) => {
    setEditPatient(pat);
    setPatName(pat.name);
    setPatAge(String(pat.age || "32"));
    setPatDob(pat.dob || "1994-06-15");
    setPatGender(pat.gender || "Female");
    setPatPhone(pat.phone || "");
    setPatEmail(pat.email || "");
    setPatBloodGroup(pat.bloodGroup || "O+");
    setPatAddress(pat.address || "");
    setPatEmergency(pat.emergencyContact || "");
    setPatAllergies(pat.allergies || "None Reported");
    setPatConditions(pat.existingConditions || "");
  };

  const handleSavePatient = (e) => {
    e.preventDefault();
    if (!patName.trim()) return;

    const payload = {
      name: patName,
      age: Number(patAge) || 30,
      dob: patDob,
      gender: patGender,
      phone: patPhone,
      email: patEmail,
      bloodGroup: patBloodGroup,
      address: patAddress,
      emergencyContact: patEmergency,
      allergies: patAllergies,
      existingConditions: patConditions
    };

    if (editPatient) {
      updatePatient(editPatient.id, payload);
      setEditPatient(null);
    } else {
      addPatient(payload);
      setShowAddPatientModal(false);
    }
  };

  // STAFF ACTIONS
  const handleAddStaffSubmit = (e) => {
    e.preventDefault();
    if (!staffName) return;

    addStaff({
      name: staffName,
      role: staffRole,
      department: staffDept,
      phone: staffPhone
    });

    setShowStaffModal(false);
    setStaffName("");
  };

  return (
    <div className="space-y-6">
      {/* Top Clinical & Financial KPI Grid */}
      <div className="grid-4" style={{ gap: "1.25rem" }}>
        <div className="stat-card">
          <div>
            <span className="stat-title">Active Doctors</span>
            <div className="stat-value" style={{ color: "var(--brand-primary)" }}>{doctors.length}</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Specialists on roster</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--brand-primary-light)", color: "var(--brand-primary)" }}>
            <IconStethoscope className="w-6 h-6" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span className="stat-title">Patients Enrolled</span>
            <div className="stat-value" style={{ color: "var(--success-color)" }}>{patients.length}</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Registered accounts</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--success-light)", color: "var(--success-color)" }}>
            <IconUsers className="w-6 h-6" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span className="stat-title">Total Appointments</span>
            <div className="stat-value" style={{ color: "#6366f1" }}>{appointments.length}</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Bookings processed</span>
          </div>
          <div className="stat-icon" style={{ background: "rgba(99, 102, 241, 0.12)", color: "#6366f1" }}>
            <IconCalendar className="w-6 h-6" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span className="stat-title">Settled Revenue</span>
            <div className="stat-value" style={{ color: "var(--warning-color)" }}>${totalRevenue.toLocaleString()}</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Bed Occupancy: {occupancyRate}%</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--warning-light)", color: "var(--warning-color)" }}>
            <IconDollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs & Controls Ribbon */}
      <div className="card" style={{ padding: "0.85rem 1.15rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            onClick={() => setActiveTab("doctors")}
            className={`btn ${activeTab === "doctors" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconStethoscope className="w-4 h-4" /> Doctors ({doctors.length})
          </button>

          <button
            onClick={() => setActiveTab("patients")}
            className={`btn ${activeTab === "patients" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconUsers className="w-4 h-4" /> Patients ({patients.length})
          </button>

          <button
            onClick={() => setActiveTab("staff")}
            className={`btn ${activeTab === "staff" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconShield className="w-4 h-4" /> Staff ({staff.length})
          </button>

          <button
            onClick={() => setActiveTab("appointments")}
            className={`btn ${activeTab === "appointments" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconCalendar className="w-4 h-4" /> Appointments ({appointments.length})
          </button>

          <button
            onClick={() => setActiveTab("billing")}
            className={`btn ${activeTab === "billing" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconDollarSign className="w-4 h-4" /> Billing ({billing.length})
          </button>

          <button
            onClick={() => setActiveTab("beds")}
            className={`btn ${activeTab === "beds" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconBed className="w-4 h-4" /> Beds ({beds.length})
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <div className="search-input-wrapper" style={{ width: "200px" }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ fontSize: "0.8rem", padding: "0.35rem 0.65rem 0.35rem 2.1rem" }}
            />
          </div>

          {activeTab === "patients" && (
            <button onClick={handleOpenAddPatient} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Register Patient
            </button>
          )}

          {activeTab === "staff" && (
            <button onClick={() => setShowStaffModal(true)} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Add Staff
            </button>
          )}

          {/* Reset Demo Data Button */}
          <button
            onClick={() => setShowResetConfirm(true)}
            className="btn btn-secondary btn-sm"
            style={{ color: "var(--danger-color)" }}
            title="Reset all hospital records to default seed values"
          >
            <IconRefresh className="w-3.5 h-3.5" /> Reset Demo
          </button>
        </div>
      </div>

      {/* TAB 1: DOCTORS MANAGEMENT */}
      {activeTab === "doctors" && <DoctorManagementView />}

      {/* TAB 2: PATIENTS MANAGEMENT */}
      {activeTab === "patients" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Patient Directory & EHR Access</h3>
            <button onClick={handleOpenAddPatient} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Enroll New Patient
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient Details</th>
                  <th>Contact Phone</th>
                  <th>Blood Group</th>
                  <th>Admission Status</th>
                  <th>Assigned Doctor / Room</th>
                  <th>Allergies & History</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((pat) => (
                  <tr key={pat.id}>
                    <td>
                      <div style={{ fontWeight: "700", color: "var(--brand-primary)" }}>{pat.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        {pat.id} • {pat.gender}, {pat.age}y (DOB: {pat.dob || "N/A"})
                      </div>
                    </td>
                    <td style={{ fontSize: "0.825rem" }}>{pat.phone}</td>
                    <td><span className="badge badge-info">{pat.bloodGroup || "O+"}</span></td>
                    <td>
                      <span className={`badge ${pat.status === "Admitted" ? "badge-warning" : "badge-success"}`}>
                        {pat.status || "Outpatient"}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.825rem" }}>
                      <div>{pat.doctorAssigned || "Outpatient Clinic"}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Room: {pat.roomNumber || "N/A"}</div>
                    </td>
                    <td style={{ fontSize: "0.78rem", maxWidth: "200px", color: "var(--text-secondary)" }}>
                      {pat.allergies ? `Allergies: ${pat.allergies}` : "None"} • {pat.existingConditions || "None"}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <button
                          onClick={() => setViewPatientHistory(pat)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.72rem" }}
                          title="View Electronic Health Records timeline"
                        >
                          <IconHistory className="w-3.5 h-3.5" /> EHR
                        </button>

                        <button
                          onClick={() => handleOpenEditPatient(pat)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.72rem" }}
                          title="Edit patient info"
                        >
                          <IconEdit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setDeletePatientTarget(pat)}
                          className="btn btn-danger btn-sm"
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.72rem" }}
                          title="Remove patient record"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: STAFF MANAGEMENT */}
      {activeTab === "staff" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Personnel & Staff Directory</h3>
            <button onClick={() => setShowStaffModal(true)} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Add Personnel
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Full Name</th>
                  <th>Designation / Role</th>
                  <th>Department</th>
                  <th>Contact Phone</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map((st) => (
                  <tr key={st.id}>
                    <td style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "var(--brand-primary)", fontWeight: "700" }}>{st.id}</td>
                    <td style={{ fontWeight: "700" }}>{st.name}</td>
                    <td>{st.role}</td>
                    <td>{st.department}</td>
                    <td style={{ fontSize: "0.825rem" }}>{st.phone}</td>
                    <td>
                      <button
                        onClick={() => setStaffDeleteTarget(st)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                        title="Remove staff record"
                      >
                        <IconTrash className="w-3.5 h-3.5" /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: APPOINTMENTS MANAGEMENT */}
      {activeTab === "appointments" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Appointments Registry</h3>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Total Bookings: {appointments.length}</span>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Appointment ID</th>
                  <th>Patient Name</th>
                  <th>Assigned Physician</th>
                  <th>Department</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{apt.id}</td>
                    <td>
                      <strong>{apt.patientName}</strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{apt.patientId}</div>
                    </td>
                    <td>{apt.doctorName}</td>
                    <td>{apt.department}</td>
                    <td style={{ fontSize: "0.825rem" }}>
                      <div>{apt.date}</div>
                      <div style={{ color: "var(--text-muted)" }}>{apt.time}</div>
                    </td>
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
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      {apt.status !== "Cancelled" && apt.status !== "Completed" && (
                        <button
                          onClick={() => cancelAppointment(apt.id, "Cancelled by hospital administration")}
                          className="btn btn-danger btn-sm"
                          style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: BILLING & INVOICES */}
      {activeTab === "billing" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Financial Billing & Tax Invoices</h3>
            <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--success-color)" }}>
              Settled Revenue: ${totalRevenue.toLocaleString()}
            </span>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient</th>
                  <th>Total Due</th>
                  <th>Breakdown</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {billing.map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{b.id}</td>
                    <td>
                      <strong>{b.patientName}</strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{b.patientId}</div>
                    </td>
                    <td style={{ fontWeight: "800", color: "var(--text-main)" }}>${b.total?.toLocaleString()}</td>
                    <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                      Consult: ${b.consultationFee} | Meds: ${b.medicineCost} | Room: ${b.roomCharges}
                    </td>
                    <td style={{ fontSize: "0.825rem" }}>{b.dueDate}</td>
                    <td>
                      <span className={`badge ${b.status === "Paid" ? "badge-success" : "badge-warning"}`}>
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        {b.status !== "Paid" && (
                          <button
                            onClick={() => updateBillingStatus(b.id, "Paid")}
                            className="btn btn-success btn-sm"
                            style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedPrintInvoice(b)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                        >
                          <IconPrinter className="w-3.5 h-3.5" /> Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: BEDS MANAGEMENT */}
      {activeTab === "beds" && (
        <div className="grid-4" style={{ gap: "1.25rem" }}>
          {beds.map((b) => (
            <div key={b.id} className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ fontFamily: "monospace", fontSize: "0.85rem", fontWeight: "700", color: "var(--brand-primary)" }}>{b.id}</span>
                  <span className={`badge ${b.status === "Occupied" ? "badge-warning" : b.status === "Cleaning" ? "badge-danger" : "badge-success"}`}>
                    {b.status}
                  </span>
                </div>
                <h4 style={{ fontSize: "1.05rem", fontWeight: "700" }}>{b.ward}</h4>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Unit: {b.room}</p>
                <div style={{ background: "var(--bg-surface-subtle)", padding: "0.5rem 0.75rem", borderRadius: "6px", marginTop: "0.75rem", fontSize: "0.8rem" }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Patient Assigned:</div>
                  <strong style={{ color: "var(--text-main)" }}>{b.patientName || "— Vacant —"}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PATIENT ADD / EDIT MODAL */}
      {(showAddPatientModal || editPatient) && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) { setShowAddPatientModal(false); setEditPatient(null); } }}>
          <div className="modal-box" style={{ maxWidth: "600px" }}>
            <button onClick={() => { setShowAddPatientModal(false); setEditPatient(null); }} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>

            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem" }}>
              {editPatient ? `Edit Patient: ${editPatient.name}` : "Enroll New Hospital Patient"}
            </h3>

            <form onSubmit={handleSavePatient} className="space-y-3" style={{ marginTop: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Full Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={patName}
                    onChange={(e) => setPatName(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    value={patEmail}
                    onChange={(e) => setPatEmail(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={patDob}
                    onChange={(e) => setPatDob(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Gender</label>
                  <select value={patGender} onChange={(e) => setPatGender(e.target.value)} className="form-control">
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Blood Group</label>
                  <select value={patBloodGroup} onChange={(e) => setPatBloodGroup(e.target.value)} className="form-control">
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={patPhone}
                    onChange={(e) => setPatPhone(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Emergency Contact</label>
                  <input
                    type="text"
                    placeholder="Relative & phone"
                    value={patEmergency}
                    onChange={(e) => setPatEmergency(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Known Allergies</label>
                <input
                  type="text"
                  placeholder="e.g. Penicillin, Latex"
                  value={patAllergies}
                  onChange={(e) => setPatAllergies(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pre-existing Medical Conditions</label>
                <input
                  type="text"
                  placeholder="e.g. Hypertension, Type 2 Diabetes"
                  value={patConditions}
                  onChange={(e) => setPatConditions(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
                <button type="button" onClick={() => { setShowAddPatientModal(false); setEditPatient(null); }} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  {editPatient ? "Update Patient" : "Enroll Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PATIENT EHR HISTORY POPUP */}
      {viewPatientHistory && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setViewPatientHistory(null); }}>
          <div className="modal-box" style={{ maxWidth: "820px", maxHeight: "85vh", overflowY: "auto" }}>
            <button onClick={() => setViewPatientHistory(null)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <IconHistory className="w-6 h-6 text-sky-500" />
                <h3 style={{ fontSize: "1.3rem", fontWeight: "800" }}>
                  EHR Medical History: {viewPatientHistory.name}
                </h3>
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                ID: {viewPatientHistory.id} • Blood Group: {viewPatientHistory.bloodGroup || "O+"} • Allergies: {viewPatientHistory.allergies || "None"}
              </p>
            </div>

            <MedicalHistoryTimeline
              patientId={viewPatientHistory.id}
              patientName={viewPatientHistory.name}
              medicalRecords={medicalRecords}
            />
          </div>
        </div>
      )}

      {/* DELETE PATIENT CONFIRMATION */}
      {deletePatientTarget && (
        <ConfirmationModal
          isOpen={true}
          onClose={() => setDeletePatientTarget(null)}
          onConfirm={() => deletePatient(deletePatientTarget.id)}
          title={`Remove Patient ${deletePatientTarget.name}?`}
          message={`Are you sure you want to remove patient ${deletePatientTarget.name} (${deletePatientTarget.id})? Any occupied hospital bed will be released.`}
          confirmText="Confirm Delete"
          confirmVariant="btn-danger"
        />
      )}

      {/* ADD STAFF MODAL */}
      {showStaffModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowStaffModal(false); }}>
          <div className="modal-box" style={{ maxWidth: "480px" }}>
            <button onClick={() => setShowStaffModal(false)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem" }}>Onboard Hospital Staff</h3>
            <form onSubmit={handleAddStaffSubmit} className="space-y-3" style={{ marginTop: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nurse Rachel Green"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Head Registered Nurse"
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emergency & Triage"
                  value={staffDept}
                  onChange={(e) => setStaffDept(e.target.value)}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="text"
                  required
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  className="form-control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                <button type="button" onClick={() => setShowStaffModal(false)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Onboard Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE STAFF CONFIRMATION */}
      {staffDeleteTarget && (
        <ConfirmationModal
          isOpen={true}
          onClose={() => setStaffDeleteTarget(null)}
          onConfirm={() => deleteStaff(staffDeleteTarget.id)}
          title={`Remove Staff Member ${staffDeleteTarget.name}?`}
          message="Are you sure you want to remove this staff personnel from hospital records?"
          confirmText="Yes, Remove"
          confirmVariant="btn-danger"
        />
      )}

      {/* PRINTABLE INVOICE MODAL */}
      {selectedPrintInvoice && (
        <PrintableInvoiceModal
          isOpen={true}
          onClose={() => setSelectedPrintInvoice(null)}
          invoice={selectedPrintInvoice}
        />
      )}

      {/* RESET DEMO DATA CONFIRMATION */}
      {showResetConfirm && (
        <ConfirmationModal
          isOpen={true}
          onClose={() => setShowResetConfirm(false)}
          onConfirm={resetToDefaultData}
          title="Reset All Hospital Demo Data?"
          message="This will reset all doctors, patients, appointments, medical records, beds, and invoices back to the initial seed dataset. Any newly added test records will be restored to default."
          confirmText="Reset to Seed Data"
          confirmVariant="btn-danger"
        />
      )}
    </div>
  );
};
