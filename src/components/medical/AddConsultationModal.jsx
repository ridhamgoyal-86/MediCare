import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import { IconStethoscope, IconX, IconCheck } from "../common/Icons";

export const AddConsultationModal = ({
  isOpen,
  onClose,
  appointment = null,
  patient = null,
  onComplete = null
}) => {
  const { user } = useAuth();
  const { patients, addMedicalRecord, completeAppointment } = useHospital();

  const activePatientId = appointment?.patientId || patient?.id || patients[0]?.id || "";
  const [selectedPatientId, setSelectedPatientId] = useState(activePatientId);

  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState(appointment?.reason || "");
  const [treatment, setTreatment] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [bp, setBp] = useState("120/80 mmHg");
  const [heartRate, setHeartRate] = useState("72 bpm");
  const [temperature, setTemperature] = useState("98.6 °F");
  const [spo2, setSpo2] = useState("99%");
  const [prescriptions, setPrescriptions] = useState("");
  const [followUpDate, setFollowUpDate] = useState("In 2 Weeks");

  if (!isOpen) return null;

  const currentPatient = patients.find((p) => p.id === selectedPatientId) || patient || patients[0];
  const docName = user?.name || appointment?.doctorName || "Dr. Sarah Jenkins";
  const docSpecialty = user?.specialty || appointment?.department || "Cardiology";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!diagnosis.trim()) return;

    const recordPayload = {
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      recordType: "Consultation",
      date: new Date().toISOString().split("T")[0],
      diagnosis,
      symptoms: symptoms || "Routine Clinical Consultation",
      treatment: treatment || "Prescription and lifestyle advice issued",
      clinicalNotes: clinicalNotes || "Patient observed in clinic. Condition stable.",
      doctorId: user?.id || appointment?.doctorId || "DOC-2001",
      doctorName: docName,
      doctorSpecialty: docSpecialty,
      vitals: {
        bp,
        heartRate,
        temperature,
        spo2
      },
      allergiesNoted: currentPatient.allergies || "None Reported",
      prescriptions: prescriptions ? [prescriptions] : [],
      followUpDate,
      authorName: docName,
      authorRole: "Attending Specialist"
    };

    if (appointment) {
      completeAppointment(appointment.id, recordPayload);
    } else {
      addMedicalRecord(recordPayload);
    }

    if (onComplete) onComplete(recordPayload);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={{ maxWidth: "620px" }}>
        <button onClick={onClose} className="modal-close-btn" title="Close">
          <IconX className="w-5 h-5" />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
          <div className="brand-icon" style={{ width: "42px", height: "42px", background: "var(--brand-primary-light)", color: "var(--brand-primary)" }}>
            <IconStethoscope className="w-5 h-5" />
          </div>
          <div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "800" }}>
              {appointment ? "Complete Consultation & Record EHR" : "Add Clinical Consultation Note"}
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Doctor: <strong>{docName}</strong> ({docSpecialty})
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Patient Selector */}
          <div className="form-group">
            <label className="form-label">Patient Record</label>
            {appointment || patient ? (
              <input
                type="text"
                disabled
                value={`${currentPatient.name} (${currentPatient.id}) - ${currentPatient.gender || ''}, ${currentPatient.age || ''}y`}
                className="form-control"
                style={{ background: "var(--bg-surface-subtle)" }}
              />
            ) : (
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
            )}
          </div>

          {/* Vitals Grid */}
          <div style={{ background: "var(--bg-surface-subtle)", padding: "0.75rem", borderRadius: "var(--radius-sm)" }}>
            <label className="form-label" style={{ marginBottom: "0.4rem" }}>Patient Vitals at Consultation</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem" }}>
              <input
                type="text"
                placeholder="BP (120/80)"
                value={bp}
                onChange={(e) => setBp(e.target.value)}
                className="form-control"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.5rem" }}
              />
              <input
                type="text"
                placeholder="Pulse (72 bpm)"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                className="form-control"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.5rem" }}
              />
              <input
                type="text"
                placeholder="Temp (98.6 F)"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="form-control"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.5rem" }}
              />
              <input
                type="text"
                placeholder="SpO2 (99%)"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
                className="form-control"
                style={{ fontSize: "0.8rem", padding: "0.35rem 0.5rem" }}
              />
            </div>
          </div>

          {/* Diagnosis & Symptoms */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Clinical Diagnosis *</label>
              <input
                type="text"
                required
                placeholder="e.g. Stage 1 Hypertension"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="form-control"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Reported Symptoms</label>
              <input
                type="text"
                placeholder="e.g. Occasional headache, fatigue"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          {/* Treatment & Notes */}
          <div className="form-group">
            <label className="form-label">Treatment & Management Plan</label>
            <input
              type="text"
              placeholder="e.g. Antihypertensive therapy, daily walking, low sodium diet"
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Doctor's Clinical Notes</label>
            <textarea
              rows="2"
              placeholder="Clinical observations, test evaluations, advice..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="form-control"
            ></textarea>
          </div>

          {/* Prescriptions & Follow up */}
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "0.75rem" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Prescribed Medicine</label>
              <input
                type="text"
                placeholder="e.g. Lisinopril 10mg - once daily"
                value={prescriptions}
                onChange={(e) => setPrescriptions(e.target.value)}
                className="form-control"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Follow-up Recommendation</label>
              <input
                type="text"
                placeholder="e.g. In 2 Weeks"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
            <button type="button" onClick={onClose} className="btn btn-secondary btn-md">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-md">
              <IconCheck className="w-4 h-4" /> Save to Patient EHR
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
