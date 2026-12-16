import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useHospital } from "../context/HospitalContext";
import { MedicalHistoryTimeline } from "../components/medical/MedicalHistoryTimeline";
import { AIAssistantWidget } from "../components/ai/AIAssistantWidget";
import { PrintablePrescriptionModal } from "../components/common/PrintablePrescriptionModal";
import { PrintableInvoiceModal } from "../components/common/PrintableInvoiceModal";
import { ConfirmationModal } from "../components/common/ConfirmationModal";
import { DoctorDetailsModal } from "../components/common/DoctorDetailsModal";
import { DoctorAvatar } from "../components/common/DoctorAvatar";
import {
  IconCalendar,
  IconStethoscope,
  IconFileText,
  IconDollarSign,
  IconPlus,
  IconSearch,
  IconCheck,
  IconX,
  IconClock,
  IconShield,
  IconHeartPulse,
  IconHistory,
  IconBot,
  IconPrinter
} from "../components/common/Icons";

export const PatientDashboard = () => {
  const { user } = useAuth();
  const {
    doctors,
    appointments,
    prescriptions,
    billing,
    medicalRecords,
    addAppointment,
    cancelAppointment,
    updateBillingStatus
  } = useHospital();

  const [activeTab, setActiveTab] = useState("book");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [searchDoc, setSearchDoc] = useState("");

  // Doctor Details & Booking Modal State
  const [detailsDoctor, setDetailsDoctor] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [bookingDate, setBookingDate] = useState(new Date(Date.now() + 86400000).toISOString().split("T")[0]);
  const [bookingTime, setBookingTime] = useState("10:00 AM");
  const [reason, setReason] = useState("General Health Consultation");
  const [bookingError, setBookingError] = useState("");

  // Cancel Confirmation Modal
  const [cancelAptId, setCancelAptId] = useState(null);

  // Print Modals
  const [selectedPrintRx, setSelectedPrintRx] = useState(null);
  const [selectedPrintInvoice, setSelectedPrintInvoice] = useState(null);

  const patientName = user?.name || "Marcus Vance";
  const patientId = user?.id || "PAT-1001";

  // Filtered Doctors
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSpec = selectedSpecialty === "All" || doc.department === selectedSpecialty || doc.specialization?.includes(selectedSpecialty);
    const matchesSearch = doc.name.toLowerCase().includes(searchDoc.toLowerCase()) || doc.specialization?.toLowerCase().includes(searchDoc.toLowerCase());
    return matchesSpec && matchesSearch;
  });

  const myAppointments = appointments.filter((apt) =>
    apt.patientName?.toLowerCase().includes(patientName.toLowerCase()) ||
    patientName.toLowerCase().includes(apt.patientName?.toLowerCase() || "") ||
    apt.patientId === patientId
  );

  const myPrescriptions = prescriptions.filter((rx) =>
    rx.patientName?.toLowerCase().includes(patientName.toLowerCase()) ||
    patientName.toLowerCase().includes(rx.patientName?.toLowerCase() || "") ||
    rx.patientId === patientId
  );

  const myBilling = billing.filter((bill) =>
    bill.patientName?.toLowerCase().includes(patientName.toLowerCase()) ||
    patientName.toLowerCase().includes(bill.patientName?.toLowerCase() || "") ||
    bill.patientId === patientId
  );

  const myRecords = medicalRecords.filter((rec) =>
    rec.patientName?.toLowerCase().includes(patientName.toLowerCase()) ||
    patientName.toLowerCase().includes(rec.patientName?.toLowerCase() || "") ||
    rec.patientId === patientId
  );

  const handleBookSubmit = (e) => {
    e.preventDefault();
    setBookingError("");
    if (!selectedDoc) return;

    const res = addAppointment({
      patientId,
      patientName,
      doctorId: selectedDoc.id,
      doctorName: selectedDoc.name,
      department: selectedDoc.department || selectedDoc.specialization,
      date: bookingDate,
      time: bookingTime,
      reason,
      status: "Scheduled"
    });

    if (res && res.conflict) {
      setBookingError(res.message);
      return;
    }

    setSelectedDoc(null);
    setActiveTab("appointments");
  };

  return (
    <div className="space-y-6">
      {/* Patient Welcome Header */}
      <div className="card" style={{ padding: "1.5rem", borderLeft: "4px solid var(--brand-primary)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <img
            src={user?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"}
            alt={patientName}
            style={{ width: "52px", height: "52px", borderRadius: "50%", objectFit: "cover", border: "2px solid var(--brand-primary)" }}
          />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <h2 style={{ fontSize: "1.45rem", fontWeight: "800" }}>Welcome, {patientName}!</h2>
              <span className="badge badge-info">Patient ID: {patientId}</span>
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
              Electronic Health Portal • Book consultations, access medical history, prescriptions, and payments
            </p>
          </div>
        </div>

        <button onClick={() => setActiveTab("book")} className="btn btn-primary btn-md">
          <IconPlus className="w-4 h-4" /> Book New Appointment
        </button>
      </div>

      {/* Patient Navigation Tabs */}
      <div className="card" style={{ padding: "0.5rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button
          onClick={() => setActiveTab("book")}
          className={`btn ${activeTab === "book" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconSearch className="w-4 h-4" /> Find Doctor & Book ({doctors.length})
        </button>

        <button
          onClick={() => setActiveTab("appointments")}
          className={`btn ${activeTab === "appointments" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconCalendar className="w-4 h-4" /> My Appointments ({myAppointments.length})
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`btn ${activeTab === "history" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconHistory className="w-4 h-4" /> Medical History ({myRecords.length})
        </button>

        <button
          onClick={() => setActiveTab("prescriptions")}
          className={`btn ${activeTab === "prescriptions" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconFileText className="w-4 h-4" /> Prescriptions ({myPrescriptions.length})
        </button>

        <button
          onClick={() => setActiveTab("billing")}
          className={`btn ${activeTab === "billing" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconDollarSign className="w-4 h-4" /> Billing & Invoices ({myBilling.length})
        </button>

        <button
          onClick={() => setActiveTab("ai")}
          className={`btn ${activeTab === "ai" ? "btn-primary" : "btn-secondary"} btn-sm`}
        >
          <IconBot className="w-4 h-4" /> AI Health Assistant
        </button>
      </div>

      {/* TAB 1: FIND DOCTOR & BOOK APPOINTMENT */}
      {activeTab === "book" && (
        <div className="space-y-4">
          {/* Search & Filter controls */}
          <div className="card" style={{ padding: "1rem 1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div className="search-input-wrapper" style={{ maxWidth: "340px" }}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search doctor by name or specialty..."
                value={searchDoc}
                onChange={(e) => setSearchDoc(e.target.value)}
                className="form-control"
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
              {["All", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "General Medicine"].map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`btn ${selectedSpecialty === spec ? "btn-primary" : "btn-secondary"} btn-sm`}
                  style={{ fontSize: "0.75rem", padding: "0.35rem 0.75rem" }}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* Doctors Grid Cards */}
          <div className="grid-3" style={{ gap: "1.25rem" }}>
            {filteredDoctors.map((doc) => (
              <div key={doc.id} className="card" style={{ padding: "1.35rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", gap: "0.85rem", alignItems: "flex-start", marginBottom: "0.85rem" }}>
                    <DoctorAvatar doctor={doc} size={52} showStatus />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: "800", color: "var(--brand-primary)" }}>{doc.name}</h3>
                      <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "600" }}>{doc.specialization}</p>
                      <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.35rem" }}>
                        <span className={`badge ${doc.status === "Active" ? "badge-success" : "badge-warning"}`}>
                          {doc.status || "Active"}
                        </span>
                        <span className="badge badge-info">${doc.consultationFee} Fee</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1" style={{ fontSize: "0.825rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                    <div><strong>Department:</strong> {doc.department}</div>
                    <div><strong>Qualification:</strong> {doc.qualification || "MD, MBBS"}</div>
                    <div><strong>Experience:</strong> {doc.experience || "10+ Years"}</div>
                    <div><strong>Hours:</strong> {doc.availability}</div>
                    {doc.bio && (
                      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.5rem", lineHeight: 1.4 }}>
                        {doc.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div style={{ paddingTop: "0.85rem", borderTop: "1px solid var(--border-main)", display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={() => setDetailsDoctor(doc)}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, justifyContent: "center", fontSize: "0.8rem", padding: "0.35rem 0.5rem" }}
                    title="View doctor qualifications and schedule"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => {
                      setSelectedDoc(doc);
                      setBookingError("");
                    }}
                    disabled={doc.status === "On Leave" || doc.status === "Inactive"}
                    className="btn btn-primary btn-sm"
                    style={{
                      flex: 1.4,
                      justifyContent: "center",
                      fontSize: "0.8rem",
                      padding: "0.35rem 0.5rem",
                      opacity: (doc.status === "On Leave" || doc.status === "Inactive") ? 0.6 : 1,
                      cursor: (doc.status === "On Leave" || doc.status === "Inactive") ? "not-allowed" : "pointer"
                    }}
                  >
                    <IconCalendar className="w-4 h-4" />
                    {doc.status === "On Leave" ? "On Leave" : "Book Slot"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MY APPOINTMENTS */}
      {activeTab === "appointments" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconCalendar className="w-5 h-5 text-sky-500" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Your Booked Appointments</h3>
            </div>
            <button onClick={() => setActiveTab("book")} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Book Another
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Doctor & Department</th>
                  <th>Date & Time</th>
                  <th>Reason / Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--text-muted)" }}>
                      You have no appointments on file. Click "Book New Appointment" to schedule a visit.
                    </td>
                  </tr>
                ) : (
                  myAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{apt.id}</td>
                      <td>
                        <strong>{apt.doctorName}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{apt.department}</div>
                      </td>
                      <td style={{ fontSize: "0.825rem" }}>
                        <div style={{ fontWeight: "700" }}>{apt.time}</div>
                        <div style={{ color: "var(--text-muted)" }}>{apt.date}</div>
                      </td>
                      <td style={{ fontSize: "0.85rem", maxWidth: "200px" }}>{apt.reason || apt.type || "General Consultation"}</td>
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
                        {apt.status === "Scheduled" || apt.status === "Confirmed" ? (
                          <button
                            onClick={() => setCancelAptId(apt.id)}
                            className="btn btn-danger btn-sm"
                            style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                            title="Cancel this appointment"
                          >
                            <IconX className="w-3.5 h-3.5" /> Cancel
                          </button>
                        ) : (
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                            {apt.status === "Completed" ? "Completed" : "Closed"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MEDICAL HISTORY TIMELINE */}
      {activeTab === "history" && (
        <MedicalHistoryTimeline
          patientId={patientId}
          patientName={patientName}
          medicalRecords={medicalRecords}
          canAdd={false}
        />
      )}

      {/* TAB 4: MY PRESCRIPTIONS */}
      {activeTab === "prescriptions" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <IconFileText className="w-5 h-5 text-emerald-500" />
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Active Electronic Prescriptions</h3>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Prescription ID</th>
                  <th>Prescribing Doctor</th>
                  <th>Issue Date</th>
                  <th>Diagnosis</th>
                  <th>Medication Instructions</th>
                  <th>Print Slip</th>
                </tr>
              </thead>
              <tbody>
                {myPrescriptions.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--text-muted)" }}>
                      No active prescriptions found in your medical chart.
                    </td>
                  </tr>
                ) : (
                  myPrescriptions.map((rx) => (
                    <tr key={rx.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{rx.id}</td>
                      <td>
                        <strong>{rx.doctorName}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{rx.doctorSpecialty || "Specialist"}</div>
                      </td>
                      <td style={{ fontSize: "0.825rem" }}>{rx.date}</td>
                      <td style={{ fontSize: "0.85rem", fontWeight: "600" }}>{rx.diagnosis || "Clinical Care"}</td>
                      <td style={{ fontSize: "0.8rem", maxWidth: "260px" }}>
                        {Array.isArray(rx.medications)
                          ? rx.medications.map((m) => `${m.name} (${m.dosage} - ${m.frequency || m.duration})`).join("; ")
                          : rx.medicine || "Standard prescription dosage"}
                      </td>
                      <td>
                        <button
                          onClick={() => setSelectedPrintRx(rx)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                        >
                          <IconPrinter className="w-3.5 h-3.5" /> View & Print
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

      {/* TAB 5: BILLING & INVOICES */}
      {activeTab === "billing" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconDollarSign className="w-5 h-5 text-amber-500" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Billing Statements</h3>
            </div>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Total Invoices: {myBilling.length}</span>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Service / Department</th>
                  <th>Due Date</th>
                  <th>Breakdown</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {myBilling.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--text-muted)" }}>
                      No billing records pending for your account.
                    </td>
                  </tr>
                ) : (
                  myBilling.map((bill) => (
                    <tr key={bill.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{bill.id}</td>
                      <td>
                        <strong>{bill.department || "Outpatient Care"}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{bill.doctorName}</div>
                      </td>
                      <td style={{ fontSize: "0.825rem" }}>{bill.dueDate}</td>
                      <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                        Consult: ${bill.consultationFee || 0} | Meds: ${bill.medicineCost || 0} | Room: ${bill.roomCharges || 0}
                      </td>
                      <td style={{ fontWeight: "800", fontSize: "0.95rem" }}>${bill.total}</td>
                      <td>
                        <span className={`badge ${bill.status === "Paid" ? "badge-success" : "badge-warning"}`}>
                          {bill.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.35rem" }}>
                          {bill.status !== "Paid" && (
                            <button
                              onClick={() => updateBillingStatus(bill.id, "Paid")}
                              className="btn btn-success btn-sm"
                              style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                            >
                              Pay Now
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedPrintInvoice(bill)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: "0.25rem 0.55rem", fontSize: "0.75rem" }}
                          >
                            <IconPrinter className="w-3.5 h-3.5" /> Receipt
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

      {/* TAB 6: AI HEALTH ASSISTANT */}
      {activeTab === "ai" && (
        <AIAssistantWidget isEmbedded={true} />
      )}

      {/* APPOINTMENT BOOKING MODAL */}
      {selectedDoc && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setSelectedDoc(null); }}>
          <div className="modal-box" style={{ maxWidth: "520px" }}>
            <button onClick={() => setSelectedDoc(null)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>

            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem" }}>
              Book Appointment with {selectedDoc.name}
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              {selectedDoc.specialization} • {selectedDoc.department} Department
            </p>

            {bookingError && (
              <div style={{ background: "var(--danger-light)", color: "var(--danger-color)", padding: "0.65rem 0.85rem", borderRadius: "6px", fontSize: "0.825rem", marginBottom: "1rem" }}>
                ⚠️ {bookingError}
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-3">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Consultation Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Available Time Slot</label>
                  <select
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="form-control"
                  >
                    {(selectedDoc.availableSlots || ["09:00 AM", "10:00 AM", "11:30 AM", "02:00 PM", "03:30 PM"]).map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Reason for Visit / Symptoms</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe your health symptoms or consultation goals..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="form-control"
                ></textarea>
              </div>

              {/* Consultation Fee Preview */}
              <div style={{ background: "var(--bg-surface-subtle)", padding: "0.75rem 1rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>Consultation Fee</span>
                  <strong style={{ fontSize: "1.1rem", color: "var(--brand-primary)" }}>${selectedDoc.consultationFee}</strong>
                </div>
                <span className="badge badge-success">Pay at Clinic / Post-Consult</span>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
                <button type="button" onClick={() => setSelectedDoc(null)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL APPOINTMENT CONFIRMATION */}
      {cancelAptId && (
        <ConfirmationModal
          isOpen={true}
          onClose={() => setCancelAptId(null)}
          onConfirm={() => cancelAppointment(cancelAptId, "Cancelled by patient")}
          title="Cancel Appointment"
          message="Are you sure you wish to cancel this scheduled appointment? You can re-schedule at any time."
          confirmText="Yes, Cancel Booking"
          confirmVariant="btn-danger"
        />
      )}

      {/* PRINTABLE RX MODAL */}
      {selectedPrintRx && (
        <PrintablePrescriptionModal
          isOpen={true}
          onClose={() => setSelectedPrintRx(null)}
          prescription={selectedPrintRx}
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

      {/* DOCTOR DETAILS DOSSIER MODAL */}
      <DoctorDetailsModal
        doctor={detailsDoctor}
        isOpen={!!detailsDoctor}
        onClose={() => setDetailsDoctor(null)}
        onBook={(d) => {
          setSelectedDoc(d);
          setBookingError("");
        }}
      />
    </div>
  );
};
