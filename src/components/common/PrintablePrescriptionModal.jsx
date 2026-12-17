import React from "react";
import { IconPrinter, IconX, IconStethoscope } from "./Icons";

export const PrintablePrescriptionModal = ({ isOpen, onClose, prescription }) => {
  if (!isOpen || !prescription) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box printable-card" style={{ maxWidth: "680px", background: "#ffffff", color: "#0f172a" }}>
        {/* Actions bar (hidden in print) */}
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", paddingBottom: "0.75rem", borderBottom: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: "600" }}>
            Electronic Clinical Prescription Preview
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button onClick={handlePrint} className="btn btn-primary btn-sm">
              <IconPrinter className="w-4 h-4" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="btn btn-secondary btn-sm">
              <IconX className="w-4 h-4" /> Close
            </button>
          </div>
        </div>

        {/* PRINTABLE PRESCRIPTION SLIP */}
        <div className="prescription-print-document" style={{ padding: "1rem", border: "2px solid #0284c7", borderRadius: "8px", position: "relative" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #0284c7", paddingBottom: "0.85rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#0284c7", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconStethoscope className="w-6 h-6" />
              </div>
              <div>
                <h2 style={{ fontSize: "1.4rem", fontWeight: "900", color: "#0284c7", margin: 0, letterSpacing: "-0.5px" }}>
                  MediCare Hospital
                </h2>
                <p style={{ fontSize: "0.75rem", color: "#64748b", margin: 0 }}>
                  Center for Advanced Clinical Medicine & Research • License #HSP-NY-8421
                </p>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "0.85rem", fontWeight: "700", color: "#0f172a" }}>{prescription.doctorName}</div>
              <div style={{ fontSize: "0.75rem", color: "#0284c7", fontWeight: "600" }}>{prescription.doctorSpecialty || "Medical Specialist"}</div>
              <div style={{ fontSize: "0.7rem", color: "#64748b" }}>Date: {prescription.date || new Date().toISOString().split("T")[0]}</div>
            </div>
          </div>

          {/* Patient Details Ribbon */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "0.75rem", background: "#f8fafc", padding: "0.6rem 0.85rem", borderRadius: "6px", marginBottom: "1rem", border: "1px solid #e2e8f0", fontSize: "0.825rem" }}>
            <div>
              <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Patient Name:</span>
              <div style={{ fontWeight: "800", color: "#0f172a" }}>{prescription.patientName}</div>
            </div>
            <div>
              <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Patient ID:</span>
              <div style={{ fontFamily: "monospace", fontWeight: "700" }}>{prescription.patientId || "PAT-1001"}</div>
            </div>
            <div>
              <span style={{ color: "#64748b", fontSize: "0.75rem" }}>Rx ID:</span>
              <div style={{ fontFamily: "monospace", fontWeight: "700", color: "#0284c7" }}>{prescription.id}</div>
            </div>
          </div>

          {/* Diagnosis */}
          {prescription.diagnosis && (
            <div style={{ marginBottom: "1rem", fontSize: "0.85rem" }}>
              <strong style={{ color: "#0284c7" }}>Clinical Diagnosis:</strong>{" "}
              <span style={{ fontWeight: "700", color: "#0f172a" }}>{prescription.diagnosis}</span>
            </div>
          )}

          {/* Rx Symbol */}
          <div style={{ fontSize: "1.75rem", fontWeight: "900", fontFamily: "serif", color: "#0284c7", marginBottom: "0.5rem" }}>
            ℞
          </div>

          {/* Medications Table */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1.25rem", fontSize: "0.825rem" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                <th style={{ padding: "0.5rem", borderBottom: "2px solid #cbd5e1" }}>#</th>
                <th style={{ padding: "0.5rem", borderBottom: "2px solid #cbd5e1" }}>Medicine / Formulation</th>
                <th style={{ padding: "0.5rem", borderBottom: "2px solid #cbd5e1" }}>Dosage & Frequency</th>
                <th style={{ padding: "0.5rem", borderBottom: "2px solid #cbd5e1" }}>Duration</th>
                <th style={{ padding: "0.5rem", borderBottom: "2px solid #cbd5e1" }}>Instructions</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(prescription.medications) && prescription.medications.length > 0 ? (
                prescription.medications.map((m, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={{ padding: "0.5rem", color: "#64748b" }}>{idx + 1}</td>
                    <td style={{ padding: "0.5rem", fontWeight: "700", color: "#0f172a" }}>{m.name}</td>
                    <td style={{ padding: "0.5rem" }}>{m.dosage} • {m.frequency || "Once Daily"}</td>
                    <td style={{ padding: "0.5rem" }}>{m.duration}</td>
                    <td style={{ padding: "0.5rem", color: "#475569" }}>{m.instructions || "After meals"}</td>
                  </tr>
                ))
              ) : (
                <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={{ padding: "0.5rem", color: "#64748b" }}>1</td>
                  <td style={{ padding: "0.5rem", fontWeight: "700", color: "#0f172a" }}>{prescription.medicine || "Standard Clinical Medication"}</td>
                  <td style={{ padding: "0.5rem" }}>{prescription.dosage || "As directed"}</td>
                  <td style={{ padding: "0.5rem" }}>{prescription.duration || "14 Days"}</td>
                  <td style={{ padding: "0.5rem", color: "#475569" }}>{prescription.instructions || "Take with water after meals"}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Advice & Notes */}
          {prescription.notes && (
            <div style={{ background: "#f8fafc", padding: "0.75rem", borderRadius: "6px", marginBottom: "1.5rem", fontSize: "0.8rem", borderLeft: "3px solid #0284c7" }}>
              <strong>Dietary & Clinical Advice:</strong> {prescription.notes}
            </div>
          )}

          {/* Footer & Signature */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: "1rem", borderTop: "1px dashed #cbd5e1" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
              {prescription.followUpDate && (
                <div><strong>Follow-up Visit:</strong> {prescription.followUpDate}</div>
              )}
              <div>Emergency Hotline: +1 (800) 555-CARE</div>
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{ width: "160px", borderBottom: "1px solid #0f172a", marginBottom: "0.25rem", fontStyle: "italic", fontFamily: "cursive", color: "#0369a1", fontSize: "1.1rem" }}>
                {prescription.doctorName}
              </div>
              <div style={{ fontSize: "0.75rem", fontWeight: "700" }}>Authorized Signature</div>
              <div style={{ fontSize: "0.65rem", color: "#64748b" }}>Reg #MC-99420</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
