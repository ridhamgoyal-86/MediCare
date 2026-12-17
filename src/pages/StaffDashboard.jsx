import React, { useState } from "react";
import { useHospital } from "../context/HospitalContext";
import { PrintableInvoiceModal } from "../components/common/PrintableInvoiceModal";
import { ConfirmationModal } from "../components/common/ConfirmationModal";
import {
  IconBed,
  IconDollarSign,
  IconUserCheck,
  IconPlus,
  IconX,
  IconCheck,
  IconPrinter,
  IconSearch,
  IconUsers
} from "../components/common/Icons";

export const StaffDashboard = () => {
  const {
    beds,
    updateBedStatus,
    assignBed,
    dischargeBed,
    patients,
    billing,
    addBilling,
    updateBillingStatus
  } = useHospital();

  const [activeTab, setActiveTab] = useState("beds");
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedPrintInvoice, setSelectedPrintInvoice] = useState(null);

  // Bed Assignment Modal State
  const [assignBedModalOpen, setAssignBedModalOpen] = useState(false);
  const [targetBedId, setTargetBedId] = useState("");
  const [assignPatientId, setAssignPatientId] = useState(patients[0]?.id || "");

  // Discharge Confirmation State
  const [dischargeBedTarget, setDischargeBedTarget] = useState(null);

  // Bill Form State
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || "");
  const [consultFee, setConsultFee] = useState("150");
  const [medCost, setMedCost] = useState("65");
  const [roomCost, setRoomCost] = useState("200");
  const [labCost, setLabCost] = useState("90");
  const [paymentStatus, setPaymentStatus] = useState("Unpaid");

  const occupiedBeds = beds.filter((b) => b.status === "Occupied");
  const availableBeds = beds.filter((b) => b.status === "Available");
  const cleaningBeds = beds.filter((b) => b.status === "Cleaning");

  const handleOpenAssignModal = (bedId) => {
    setTargetBedId(bedId);
    setAssignBedModalOpen(true);
  };

  const handleConfirmAssignment = (e) => {
    e.preventDefault();
    const p = patients.find((pat) => pat.id === assignPatientId) || patients[0];
    if (p && targetBedId) {
      assignBed(targetBedId, p.id, p.name);
    }
    setAssignBedModalOpen(false);
  };

  const handleBillingSubmit = (e) => {
    e.preventDefault();
    const patientObj = patients.find((p) => p.id === selectedPatientId) || patients[0];

    const newBill = addBilling({
      patientId: patientObj?.id || "PAT-1001",
      patientName: patientObj?.name || "Marcus Vance",
      consultationFee: Number(consultFee),
      medicineCost: Number(medCost),
      roomCharges: Number(roomCost),
      labCharges: Number(labCost),
      status: paymentStatus
    });

    setShowBillModal(false);
    setSelectedPrintInvoice(newBill);
  };

  return (
    <div className="space-y-6">
      {/* Staff Stats */}
      <div className="grid-3" style={{ gap: "1.25rem" }}>
        <div className="stat-card">
          <div>
            <span className="stat-title">Total Hospital Beds</span>
            <div className="stat-value" style={{ color: "var(--brand-primary)" }}>{beds.length} Units</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Across all clinical wards</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--brand-primary-light)", color: "var(--brand-primary)" }}>
            <IconBed className="w-6 h-6" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span className="stat-title">Available & Ready</span>
            <div className="stat-value" style={{ color: "var(--success-color)" }}>{availableBeds.length} Beds</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Ready for admission ({cleaningBeds.length} in cleaning)</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--success-light)", color: "var(--success-color)" }}>
            <IconCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span className="stat-title">Current Inpatients</span>
            <div className="stat-value" style={{ color: "var(--warning-color)" }}>{occupiedBeds.length} Admitted</div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Bed Occupancy: {Math.round((occupiedBeds.length / beds.length) * 100)}%</span>
          </div>
          <div className="stat-icon" style={{ background: "var(--warning-light)", color: "var(--warning-color)" }}>
            <IconUserCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="card" style={{ padding: "0.75rem 1rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            onClick={() => setActiveTab("beds")}
            className={`btn ${activeTab === "beds" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconBed className="w-4 h-4" /> Ward & Bed Inventory ({beds.length})
          </button>

          <button
            onClick={() => setActiveTab("billing")}
            className={`btn ${activeTab === "billing" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconDollarSign className="w-4 h-4" /> Patient Invoices ({billing.length})
          </button>

          <button
            onClick={() => setActiveTab("patients")}
            className={`btn ${activeTab === "patients" ? "btn-primary" : "btn-secondary"} btn-sm`}
          >
            <IconUsers className="w-4 h-4" /> Inpatient Roster ({occupiedBeds.length})
          </button>
        </div>

        {activeTab === "billing" && (
          <button onClick={() => setShowBillModal(true)} className="btn btn-primary btn-sm">
            <IconPlus className="w-4 h-4" /> Create Patient Invoice
          </button>
        )}
      </div>

      {/* TAB 1: BEDS MANAGEMENT */}
      {activeTab === "beds" && (
        <div className="grid-4" style={{ gap: "1.25rem" }}>
          {beds.map((bed) => {
            const isOccupied = bed.status === "Occupied";
            const isCleaning = bed.status === "Cleaning";
            const isAvailable = bed.status === "Available";

            return (
              <div key={bed.id} className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.85rem" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <span style={{ fontFamily: "monospace", fontSize: "0.85rem", fontWeight: "700", color: "var(--brand-primary)" }}>{bed.id}</span>
                    <span
                      className={`badge ${
                        isOccupied ? "badge-warning" : isCleaning ? "badge-danger" : "badge-success"
                      }`}
                    >
                      {bed.status}
                    </span>
                  </div>

                  <h4 style={{ fontSize: "1.05rem", fontWeight: "700" }}>{bed.ward}</h4>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Room Unit: {bed.room}</p>

                  <div style={{ padding: "0.65rem 0.85rem", background: "var(--bg-surface-subtle)", borderRadius: "var(--radius-md)", fontSize: "0.8rem" }}>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: "600" }}>Occupant</div>
                    <div style={{ fontWeight: "700", color: "var(--text-main)", marginTop: "0.15rem" }}>
                      {bed.patientName || "— Vacant Bed —"}
                    </div>
                    {bed.patientId && (
                      <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "monospace" }}>
                        ID: {bed.patientId}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bed Status Actions */}
                <div style={{ paddingTop: "0.75rem", borderTop: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  {isOccupied && (
                    <button
                      onClick={() => setDischargeBedTarget(bed)}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: "0.75rem", padding: "0.25rem 0.6rem" }}
                    >
                      Discharge
                    </button>
                  )}

                  {isAvailable && (
                    <button
                      onClick={() => handleOpenAssignModal(bed.id)}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: "0.75rem", padding: "0.25rem 0.6rem" }}
                    >
                      Assign Patient
                    </button>
                  )}

                  {isCleaning && (
                    <button
                      onClick={() => updateBedStatus(bed.id, "Available")}
                      className="btn btn-success btn-sm"
                      style={{ fontSize: "0.75rem", padding: "0.25rem 0.6rem" }}
                    >
                      Ready for Use
                    </button>
                  )}

                  {/* Manual Status Toggle */}
                  <select
                    value={bed.status}
                    onChange={(e) => updateBedStatus(bed.id, e.target.value)}
                    style={{ fontSize: "0.72rem", padding: "0.2rem 0.4rem", borderRadius: "4px", border: "1px solid var(--border-main)", background: "var(--bg-surface)", color: "var(--text-main)" }}
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: BILLING INVOICES */}
      {activeTab === "billing" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconDollarSign className="w-5 h-5 text-sky-500" />
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Hospital Invoicing & Patient Billing</h3>
            </div>
            <button onClick={() => setShowBillModal(true)} className="btn btn-primary btn-sm">
              <IconPlus className="w-4 h-4" /> Create Invoice
            </button>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient Name</th>
                  <th>Itemized Breakdown</th>
                  <th>Total Due</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {billing.map((bill) => (
                  <tr key={bill.id}>
                    <td style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "var(--brand-primary)", fontWeight: "700" }}>{bill.id}</td>
                    <td>
                      <div style={{ fontWeight: "700" }}>{bill.patientName}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{bill.patientId}</div>
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                      Consult: ${bill.consultationFee} | Meds: ${bill.medicineCost} | Room: ${bill.roomCharges} | Lab: ${bill.labCharges}
                    </td>
                    <td style={{ fontWeight: "800", color: "var(--text-main)" }}>${bill.total?.toLocaleString()}</td>
                    <td style={{ fontSize: "0.825rem", color: "var(--text-muted)" }}>{bill.dueDate}</td>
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
                            Mark Paid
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: INPATIENTS ROSTER */}
      {activeTab === "patients" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border-main)" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700" }}>Currently Admitted Inpatients</h3>
          </div>
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Ward & Bed Room</th>
                  <th>Assigned Physician</th>
                  <th>Admission Date</th>
                  <th>Allergies & Conditions</th>
                </tr>
              </thead>
              <tbody>
                {patients.filter((p) => p.status === "Admitted").map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: "monospace", fontWeight: "700", color: "var(--brand-primary)" }}>{p.id}</td>
                    <td>
                      <strong>{p.name}</strong> ({p.gender}, {p.age}y)
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{p.phone}</div>
                    </td>
                    <td style={{ fontWeight: "600" }}>{p.roomNumber || "Ward Bed"}</td>
                    <td>{p.doctorAssigned || "Attending Specialist"}</td>
                    <td style={{ fontSize: "0.825rem" }}>{p.admissionDate || "2026-08-10"}</td>
                    <td style={{ fontSize: "0.8rem", maxWidth: "240px", color: "var(--text-secondary)" }}>
                      {p.allergies ? `Allergies: ${p.allergies}` : "None"} • {p.existingConditions || "Stable"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ASSIGN PATIENT TO BED MODAL */}
      {assignBedModalOpen && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setAssignBedModalOpen(false); }}>
          <div className="modal-box" style={{ maxWidth: "480px" }}>
            <button onClick={() => setAssignBedModalOpen(false)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem" }}>
              Assign Inpatient to Bed ({targetBedId})
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Select registered patient to admit into this clinical bed.
            </p>

            <form onSubmit={handleConfirmAssignment} className="space-y-4">
              <div className="form-group">
                <label className="form-label">Select Patient</label>
                <select
                  value={assignPatientId}
                  onChange={(e) => setAssignPatientId(e.target.value)}
                  className="form-control"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) - {p.gender}, {p.age}y [{p.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                <button type="button" onClick={() => setAssignBedModalOpen(false)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Confirm Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISCHARGE PATIENT CONFIRMATION MODAL */}
      {dischargeBedTarget && (
        <ConfirmationModal
          isOpen={true}
          onClose={() => setDischargeBedTarget(null)}
          onConfirm={() => dischargeBed(dischargeBedTarget.id)}
          title={`Discharge Patient from ${dischargeBedTarget.id}?`}
          message={`Are you sure you want to discharge ${dischargeBedTarget.patientName || 'this patient'} from ${dischargeBedTarget.room}? The bed will be placed into cleaning protocol and the patient's record will be marked as Discharged.`}
          confirmText="Confirm Discharge"
          confirmVariant="btn-primary"
        />
      )}

      {/* INVOICE MODAL */}
      {showBillModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowBillModal(false); }}>
          <div className="modal-box" style={{ maxWidth: "520px" }}>
            <button onClick={() => setShowBillModal(false)} className="modal-close-btn">
              <IconX className="w-5 h-5" />
            </button>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "800", marginBottom: "0.25rem" }}>Generate Hospital Invoice</h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Calculate itemized charges and generate printable tax receipt.
            </p>

            <form onSubmit={handleBillingSubmit} className="space-y-3">
              <div className="form-group">
                <label className="form-label">Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="form-control"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Consultation Fee ($)</label>
                  <input
                    type="number"
                    required
                    value={consultFee}
                    onChange={(e) => setConsultFee(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Medicine Charges ($)</label>
                  <input
                    type="number"
                    required
                    value={medCost}
                    onChange={(e) => setMedCost(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Ward / Bed Cost ($)</label>
                  <input
                    type="number"
                    required
                    value={roomCost}
                    onChange={(e) => setRoomCost(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Lab & Diagnostics ($)</label>
                  <input
                    type="number"
                    required
                    value={labCost}
                    onChange={(e) => setLabCost(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="form-control"
                >
                  <option value="Unpaid">Unpaid / Pending</option>
                  <option value="Paid">Paid in Full</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", paddingTop: "0.5rem" }}>
                <button type="button" onClick={() => setShowBillModal(false)} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Generate & Preview Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {selectedPrintInvoice && (
        <PrintableInvoiceModal
          isOpen={true}
          onClose={() => setSelectedPrintInvoice(null)}
          invoice={selectedPrintInvoice}
        />
      )}
    </div>
  );
};
