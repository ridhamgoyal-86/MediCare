import React from "react";
import { IconPrinter, IconX, IconDollarSign, IconCheck } from "./Icons";
import { useHospital } from "../../context/HospitalContext";

export const PrintableInvoiceModal = ({ isOpen, onClose, invoice }) => {
  const { updateBillingStatus } = useHospital();
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleMarkPaid = () => {
    updateBillingStatus(invoice.id, "Paid");
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box printable-card" style={{ maxWidth: "680px", background: "#ffffff", color: "#0f172a" }}>
        {/* Actions bar (hidden in print) */}
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", paddingBottom: "0.75rem", borderBottom: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: "600" }}>
            Hospital Billing Statement & Tax Receipt
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {invoice.status !== "Paid" && (
              <button onClick={handleMarkPaid} className="btn btn-success btn-sm">
                <IconCheck className="w-4 h-4" /> Mark as Paid
              </button>
            )}
            <button onClick={handlePrint} className="btn btn-primary btn-sm">
              <IconPrinter className="w-4 h-4" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="btn btn-secondary btn-sm">
              <IconX className="w-4 h-4" /> Close
            </button>
          </div>
        </div>

        {/* PRINTABLE BILL DOCUMENT */}
        <div className="invoice-print-document" style={{ padding: "1.25rem", border: "1px solid #e2e8f0", borderRadius: "8px", position: "relative" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #0284c7", paddingBottom: "1rem", marginBottom: "1.25rem" }}>
            <div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "900", color: "#0284c7", margin: 0 }}>
                MediCare Hospital
              </h2>
              <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "0.2rem 0 0 0" }}>
                Patient Accounts & Invoicing Department • Tax ID #US-99120349
              </p>
              <p style={{ fontSize: "0.75rem", color: "#64748b", margin: 0 }}>
                742 Evergreen Terrace, Springfield • Phone: +1 (800) 555-CARE
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "1.25rem", fontWeight: "800", color: "#0284c7", fontFamily: "monospace" }}>
                {invoice.id}
              </div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Date: {invoice.dueDate || "2026-08-25"}</div>
              <div style={{ marginTop: "0.4rem" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "0.2rem 0.65rem",
                    borderRadius: "4px",
                    fontWeight: "800",
                    fontSize: "0.85rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    background: invoice.status === "Paid" ? "#d1fae5" : "#fef3c7",
                    color: invoice.status === "Paid" ? "#065f46" : "#92400e",
                    border: `1px solid ${invoice.status === "Paid" ? "#10b981" : "#f59e0b"}`
                  }}
                >
                  {invoice.status || "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Billed To / Attending Doctor */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", background: "#f8fafc", padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1.25rem", border: "1px solid #e2e8f0", fontSize: "0.825rem" }}>
            <div>
              <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Billed To Patient:</span>
              <div style={{ fontSize: "1rem", fontWeight: "800", color: "#0f172a", marginTop: "0.15rem" }}>{invoice.patientName}</div>
              <div style={{ color: "#475569" }}>Patient ID: {invoice.patientId || "PAT-1001"}</div>
              {invoice.appointmentId && <div style={{ color: "#64748b" }}>Ref Appointment: {invoice.appointmentId}</div>}
            </div>

            <div style={{ textAlign: "right" }}>
              <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700" }}>Care Department:</span>
              <div style={{ fontSize: "0.95rem", fontWeight: "700", color: "#0f172a", marginTop: "0.15rem" }}>
                {invoice.department || "General Hospital Care"}
              </div>
              <div style={{ color: "#475569" }}>Doctor: {invoice.doctorName || "Assigned Specialist"}</div>
              <div style={{ color: "#64748b" }}>Payment Method: <strong>{invoice.paymentMethod || "Pending Settlement"}</strong></div>
            </div>
          </div>

          {/* Line Items Table */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
                <th style={{ padding: "0.6rem 0.75rem", borderBottom: "2px solid #cbd5e1" }}>Item Description</th>
                <th style={{ padding: "0.6rem 0.75rem", borderBottom: "2px solid #cbd5e1" }}>Department / Category</th>
                <th style={{ padding: "0.6rem 0.75rem", borderBottom: "2px solid #cbd5e1", textAlign: "right" }}>Amount ($)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.6rem 0.75rem", fontWeight: "600" }}>Specialist Consultation Fee</td>
                <td style={{ padding: "0.6rem 0.75rem", color: "#64748b" }}>Outpatient Clinic</td>
                <td style={{ padding: "0.6rem 0.75rem", textAlign: "right" }}>${invoice.consultationFee || 150}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.6rem 0.75rem", fontWeight: "600" }}>Pharmacy & Medications</td>
                <td style={{ padding: "0.6rem 0.75rem", color: "#64748b" }}>Hospital Dispensary</td>
                <td style={{ padding: "0.6rem 0.75rem", textAlign: "right" }}>${invoice.medicineCost || 0}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.6rem 0.75rem", fontWeight: "600" }}>Inpatient Ward & Bed Accommodation</td>
                <td style={{ padding: "0.6rem 0.75rem", color: "#64748b" }}>Ward Allocation</td>
                <td style={{ padding: "0.6rem 0.75rem", textAlign: "right" }}>${invoice.roomCharges || 0}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.6rem 0.75rem", fontWeight: "600" }}>Laboratory & Diagnostic Pathology</td>
                <td style={{ padding: "0.6rem 0.75rem", color: "#64748b" }}>Pathology Lab</td>
                <td style={{ padding: "0.6rem 0.75rem", textAlign: "right" }}>${invoice.labCharges || 0}</td>
              </tr>
            </tbody>
          </table>

          {/* Totals Summary */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "1.5rem" }}>
            <div style={{ width: "260px", background: "#f8fafc", padding: "0.85rem", borderRadius: "6px", border: "1px solid #e2e8f0", fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748b" }}>Subtotal:</span>
                <span style={{ fontWeight: "600" }}>${(invoice.total || 0) - (invoice.tax || 0)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748b" }}>Estimated Tax (5%):</span>
                <span style={{ fontWeight: "600" }}>${invoice.tax || 0}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "0.5rem", borderTop: "2px solid #cbd5e1", fontSize: "1.1rem", fontWeight: "900", color: "#0284c7" }}>
                <span>Total Due:</span>
                <span>${invoice.total || 0}</span>
              </div>
            </div>
          </div>

          {/* Notes & Certification */}
          <div style={{ fontSize: "0.75rem", color: "#64748b", borderTop: "1px dashed #cbd5e1", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              This is a computer-generated invoice from MediCare Hospital Management System.
              <br />
              College Front-End Engineering Project Demonstration.
            </div>
            <div style={{ fontWeight: "700", color: "#0284c7" }}>
              MediCare Financial Services
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
