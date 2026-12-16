import React, { useState } from "react";
import {
  IconHistory,
  IconStethoscope,
  IconHeartPulse,
  IconActivity,
  IconFileText,
  IconSearch,
  IconPlus,
  IconCheck,
  IconCalendar
} from "../common/Icons";

export const MedicalHistoryTimeline = ({
  patientId,
  patientName,
  medicalRecords = [],
  onAddRecord = null,
  canAdd = false
}) => {
  const [filterType, setFilterType] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRecords = medicalRecords
    .filter((r) => !patientId || r.patientId === patientId || (patientName && r.patientName?.toLowerCase().includes(patientName.toLowerCase())))
    .filter((r) => filterType === "All" || r.recordType === filterType)
    .filter((r) =>
      searchTerm === "" ||
      r.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.patientName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="space-y-4">
      {/* Timeline Controls & Filter Bar */}
      <div className="card" style={{ padding: "1rem 1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <IconHistory className="w-5 h-5 text-cyan-300" />
            <span style={{ fontWeight: "800", fontSize: "1.15rem", color: "#ffffff" }}>
              Electronic Health Records Timeline
            </span>
          </div>

          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {["All", "Consultation", "Discharge Summary", "Post-Op Review", "Pediatric Consultation"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`btn btn-sm ${filterType === t ? "btn-primary" : "btn-secondary"}`}
                style={{ fontSize: "0.85rem", padding: "0.35rem 0.75rem", fontWeight: filterType === t ? "700" : "600", color: filterType === t ? "#0b1120" : "#e2e8f0" }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div className="search-input-wrapper" style={{ width: "240px" }}>
            <span className="search-icon" style={{ color: "#67e8f9" }}>🔍</span>
            <input
              type="text"
              placeholder="Search diagnosis or doctor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ fontSize: "0.9rem", color: "#ffffff", padding: "0.45rem 0.65rem 0.45rem 2.2rem" }}
            />
          </div>

          {canAdd && onAddRecord && (
            <button onClick={onAddRecord} className="btn btn-primary btn-sm" style={{ fontWeight: "700" }}>
              <IconPlus className="w-4 h-4" /> Add Clinical Note
            </button>
          )}
        </div>
      </div>

      {/* Timeline Container */}
      <div className="medical-timeline-container">
        {filteredRecords.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem", color: "var(--text-secondary)" }}>
            <IconFileText className="w-12 h-12" style={{ margin: "0 auto 0.75rem auto", opacity: 0.6, color: "#cbd5e1" }} />
            <h4 style={{ fontWeight: "700", fontSize: "1.2rem", color: "#ffffff" }}>No Medical Records Found</h4>
            <p style={{ fontSize: "0.9375rem", marginTop: "0.35rem", color: "#cbd5e1" }}>
              No clinical events matching the selected filters were recorded for this patient.
            </p>
          </div>
        ) : (
          filteredRecords.map((rec) => (
            <div key={rec.id} className="timeline-item card" style={{ padding: "1.35rem", position: "relative", marginBottom: "1.25rem", border: "1px solid var(--border-main)" }}>
              {/* Header banner */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.85rem", paddingBottom: "0.85rem", borderBottom: "1px solid var(--border-main)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                    <span className="badge badge-info">{rec.recordType || "Consultation"}</span>
                    <span style={{ fontSize: "0.875rem", color: "#e2e8f0", display: "inline-flex", alignItems: "center", gap: "0.35rem", fontWeight: "500" }}>
                      <IconCalendar className="w-4 h-4 text-cyan-300" /> {rec.date}
                    </span>
                    <span style={{ fontSize: "0.8rem", fontFamily: "monospace", color: "#cbd5e1", background: "var(--bg-surface-subtle)", padding: "0.15rem 0.5rem", borderRadius: "4px", border: "1px solid var(--border-main)" }}>{rec.id}</span>
                  </div>
                  <h4 style={{ fontSize: "1.25rem", fontWeight: "800", color: "#ffffff", marginTop: "0.45rem" }}>
                    {rec.diagnosis}
                  </h4>
                  <div style={{ fontSize: "0.9rem", color: "#e2e8f0", marginTop: "0.25rem" }}>
                    Patient: <strong style={{ color: "#ffffff", fontWeight: "700" }}>{rec.patientName}</strong> ({rec.patientId || "N/A"})
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "1rem", fontWeight: "700", color: "#ffffff" }}>
                    {rec.doctorName}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#67e8f9", fontWeight: "600" }}>
                    {rec.doctorSpecialty || "Medical Specialist"}
                  </div>
                </div>
              </div>

              {/* Vitals Ribbon */}
              {rec.vitals && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "0.75rem", marginBottom: "1rem", background: "var(--bg-surface-subtle)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-main)" }}>
                  <div style={{ fontSize: "0.85rem" }}>
                    <span style={{ color: "#cbd5e1", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", display: "block" }}>Blood Pressure</span>
                    <strong style={{ color: "#ffffff", fontSize: "1rem", fontWeight: "800" }}>{rec.vitals.bp || "N/A"}</strong>
                  </div>
                  <div style={{ fontSize: "0.85rem" }}>
                    <span style={{ color: "#cbd5e1", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", display: "block" }}>Heart Rate</span>
                    <strong style={{ color: "#ffffff", fontSize: "1rem", fontWeight: "800" }}>{rec.vitals.heartRate || "N/A"}</strong>
                  </div>
                  <div style={{ fontSize: "0.85rem" }}>
                    <span style={{ color: "#cbd5e1", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", display: "block" }}>Temperature</span>
                    <strong style={{ color: "#ffffff", fontSize: "1rem", fontWeight: "800" }}>{rec.vitals.temperature || "N/A"}</strong>
                  </div>
                  <div style={{ fontSize: "0.85rem" }}>
                    <span style={{ color: "#cbd5e1", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.04em", display: "block" }}>Oxygen (SpO2)</span>
                    <strong style={{ color: "#ffffff", fontSize: "1rem", fontWeight: "800" }}>{rec.vitals.spo2 || "N/A"}</strong>
                  </div>
                </div>
              )}

              {/* Details & Clinical Observation */}
              <div className="space-y-2.5" style={{ fontSize: "0.9375rem", color: "#e2e8f0", lineHeight: "1.6" }}>
                <div>
                  <strong style={{ color: "#ffffff", fontWeight: "700" }}>Reported Symptoms:</strong> <span style={{ color: "#e2e8f0" }}>{rec.symptoms || "None noted"}</span>
                </div>
                <div>
                  <strong style={{ color: "#ffffff", fontWeight: "700" }}>Treatment Plan:</strong> <span style={{ color: "#e2e8f0" }}>{rec.treatment || "Routine management"}</span>
                </div>
                {rec.clinicalNotes && (
                  <div>
                    <strong style={{ color: "#ffffff", fontWeight: "700" }}>Doctor's Clinical Notes:</strong> <span style={{ color: "#e2e8f0" }}>{rec.clinicalNotes}</span>
                  </div>
                )}
                {rec.labResults && (
                  <div>
                    <strong style={{ color: "#ffffff", fontWeight: "700" }}>Lab Findings / Diagnostics:</strong> <span style={{ color: "#e2e8f0" }}>{rec.labResults}</span>
                  </div>
                )}
              </div>

              {/* Prescriptions & Follow up */}
              {((rec.prescriptions && rec.prescriptions.length > 0) || rec.followUpDate) && (
                <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px dashed var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
                  <div style={{ fontSize: "0.9rem" }}>
                    <strong style={{ color: "#ffffff", fontWeight: "700" }}>Medications:</strong>{" "}
                    <span style={{ color: "#86efac", fontFamily: "monospace", fontWeight: "600" }}>
                      {Array.isArray(rec.prescriptions) ? rec.prescriptions.join(", ") : rec.prescriptions || "No new prescriptions"}
                    </span>
                  </div>
                  {rec.followUpDate && (
                    <span className="badge badge-warning" style={{ fontSize: "0.78rem", fontWeight: "700" }}>
                      Follow-up: {rec.followUpDate}
                    </span>
                  )}
                </div>
              )}

              {/* Verified Author sign-off */}
              <div style={{ marginTop: "0.85rem", fontSize: "0.8rem", color: "#cbd5e1", textAlign: "right", fontWeight: "500" }}>
                Entry authored by: <span style={{ color: "#ffffff", fontWeight: "600" }}>{rec.authorName || rec.doctorName}</span> ({rec.authorRole || "Attending Physician"}) • Verified EMR Entry
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
