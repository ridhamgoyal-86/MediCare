import React, { useState, useMemo } from "react";
import { useHospital } from "../../context/HospitalContext";
import { useAuth } from "../../context/AuthContext";
import { ConfirmationModal } from "../common/ConfirmationModal";
import {
  IconHeartPulse,
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCalendar,
  IconStethoscope,
  IconUsers,
  IconFileText,
  IconCheck,
  IconX,
  IconPrinter,
  IconAlertCircle,
  IconClock
} from "../common/Icons";

export const MedicalHistoryView = ({ initialPatientId = null }) => {
  const {
    patients,
    doctors,
    medicalRecords,
    addMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord
  } = useHospital();
  const { user } = useAuth();

  // Active Patient Selection
  const [selectedPatientId, setSelectedPatientId] = useState(
    initialPatientId || (patients[0]?.id || "PAT-1001")
  );

  const activePatient = useMemo(() => {
    return patients.find(p => p.id === selectedPatientId) || patients[0] || null;
  }, [patients, selectedPatientId]);

  // Filters & Search
  const [filterType, setFilterType] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Form State for Add / Edit Record
  const todayStr = new Date().toISOString().split("T")[0];
  const [recordForm, setRecordForm] = useState({
    recordType: "Consultation",
    date: todayStr,
    diagnosis: "",
    symptoms: "",
    treatment: "",
    clinicalNotes: "",
    doctorId: doctors[0]?.id || "DOC-2001",
    doctorName: doctors[0]?.name || "Dr. Sarah Jenkins",
    doctorSpecialty: doctors[0]?.department || "Cardiology",
    bp: "120/80 mmHg",
    heartRate: "72 bpm",
    temperature: "98.6 °F",
    spo2: "99%",
    labResults: "",
    prescriptions: "",
    followUpDate: "In 2 Weeks",
    authorRole: "Attending Specialist"
  });

  // Filtered records for selected patient
  const patientRecords = useMemo(() => {
    if (!activePatient) return [];
    return medicalRecords
      .filter((r) => r.patientId === activePatient.id || r.patientName?.toLowerCase() === activePatient.name?.toLowerCase())
      .filter((r) => filterType === "All" || r.recordType === filterType)
      .filter((r) => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        return (
          r.diagnosis?.toLowerCase().includes(q) ||
          r.doctorName?.toLowerCase().includes(q) ||
          r.symptoms?.toLowerCase().includes(q) ||
          r.treatment?.toLowerCase().includes(q) ||
          r.clinicalNotes?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [medicalRecords, activePatient, filterType, searchTerm]);

  const handleOpenAdd = () => {
    const doc = doctors[0];
    setRecordForm({
      recordType: "Consultation",
      date: todayStr,
      diagnosis: "",
      symptoms: "",
      treatment: "",
      clinicalNotes: "",
      doctorId: doc?.id || "DOC-2001",
      doctorName: doc?.name || "Dr. Sarah Jenkins",
      doctorSpecialty: doc?.department || "Cardiology",
      bp: "120/80 mmHg",
      heartRate: "72 bpm",
      temperature: "98.6 °F",
      spo2: "99%",
      labResults: "",
      prescriptions: "",
      followUpDate: "In 2 Weeks",
      authorRole: "Attending Specialist"
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (rec) => {
    setEditingRecord(rec);
    setRecordForm({
      recordType: rec.recordType || "Consultation",
      date: rec.date || todayStr,
      diagnosis: rec.diagnosis || "",
      symptoms: rec.symptoms || "",
      treatment: rec.treatment || "",
      clinicalNotes: rec.clinicalNotes || "",
      doctorId: rec.doctorId || doctors[0]?.id || "",
      doctorName: rec.doctorName || "",
      doctorSpecialty: rec.doctorSpecialty || "",
      bp: rec.vitals?.bp || "120/80 mmHg",
      heartRate: rec.vitals?.heartRate || "72 bpm",
      temperature: rec.vitals?.temperature || "98.6 °F",
      spo2: rec.vitals?.spo2 || "99%",
      labResults: rec.labResults || "",
      prescriptions: Array.isArray(rec.prescriptions) ? rec.prescriptions.join(", ") : (rec.prescriptions || ""),
      followUpDate: rec.followUpDate || "",
      authorRole: rec.authorRole || "Attending Specialist"
    });
  };

  const handleDoctorChange = (docId) => {
    const doc = doctors.find(d => d.id === docId);
    setRecordForm(prev => ({
      ...prev,
      doctorId: docId,
      doctorName: doc ? doc.name : prev.doctorName,
      doctorSpecialty: doc ? (doc.department || doc.specialization) : prev.doctorSpecialty
    }));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!recordForm.diagnosis.trim()) return;

    const rxList = recordForm.prescriptions
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    addMedicalRecord({
      patientId: activePatient.id,
      patientName: activePatient.name,
      recordType: recordForm.recordType,
      date: recordForm.date,
      diagnosis: recordForm.diagnosis,
      symptoms: recordForm.symptoms,
      treatment: recordForm.treatment,
      clinicalNotes: recordForm.clinicalNotes,
      doctorId: recordForm.doctorId,
      doctorName: recordForm.doctorName,
      doctorSpecialty: recordForm.doctorSpecialty,
      vitals: {
        bp: recordForm.bp,
        heartRate: recordForm.heartRate,
        temperature: recordForm.temperature,
        spo2: recordForm.spo2
      },
      allergiesNoted: activePatient.allergies,
      labResults: recordForm.labResults,
      prescriptions: rxList,
      followUpDate: recordForm.followUpDate,
      authorName: user?.name || recordForm.doctorName,
      authorRole: recordForm.authorRole
    });

    setShowAddModal(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingRecord || !recordForm.diagnosis.trim()) return;

    const rxList = recordForm.prescriptions
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    updateMedicalRecord(editingRecord.id, {
      recordType: recordForm.recordType,
      date: recordForm.date,
      diagnosis: recordForm.diagnosis,
      symptoms: recordForm.symptoms,
      treatment: recordForm.treatment,
      clinicalNotes: recordForm.clinicalNotes,
      doctorId: recordForm.doctorId,
      doctorName: recordForm.doctorName,
      doctorSpecialty: recordForm.doctorSpecialty,
      vitals: {
        bp: recordForm.bp,
        heartRate: recordForm.heartRate,
        temperature: recordForm.temperature,
        spo2: recordForm.spo2
      },
      labResults: recordForm.labResults,
      prescriptions: rxList,
      followUpDate: recordForm.followUpDate
    });

    setEditingRecord(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingRecord) {
      deleteMedicalRecord(deletingRecord.id);
      setDeletingRecord(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Electronic Health Records (EHR)</h1>
            <span className="badge badge-info">{medicalRecords.length} Clinical Records</span>
          </div>
          <p className="text-sm text-slate-200 mt-1">
            Comprehensive medical histories, clinical diagnoses, vitals, prescriptions, and follow-ups.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activePatient && (
            <button
              onClick={() => setShowPrintModal(true)}
              className="btn btn-secondary flex items-center gap-2 text-slate-200 hover:text-white"
            >
              <IconPrinter className="w-4 h-4 text-cyan-300" />
              <span>Print EHR Summary</span>
            </button>
          )}

          <button
            onClick={handleOpenAdd}
            className="btn btn-primary shadow-sm flex items-center gap-2 font-semibold"
          >
            <IconPlus className="w-4 h-4" />
            <span>Add Clinical Note</span>
          </button>
        </div>
      </div>

      {/* PATIENT SELECTOR BAR */}
      <div className="card p-4">
        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
          Select Patient File to Inspect
        </label>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="input flex-1 font-semibold text-white"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id}) — {p.gender}, {p.age} yrs • {p.department || "General"} ({p.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ACTIVE PATIENT DEMOGRAPHIC & CLINICAL PROFILE BANNER */}
      {activePatient ? (
        <div className="card p-6 border-l-4 border-l-brand-primary">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-cyan-500/20 text-cyan-300 border-2 border-cyan-400/40 flex items-center justify-center font-extrabold text-2xl shrink-0 shadow-sm">
                {activePatient.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl font-bold text-white tracking-tight">{activePatient.name}</h2>
                  <span className="badge badge-info font-mono text-xs">{activePatient.id}</span>
                  <span className={`badge ${activePatient.status === "Admitted" ? "badge-danger" : "badge-success"}`}>
                    {activePatient.status}
                  </span>
                </div>
                {/* Age, DOB, Gender, Phone, Room - High Visibility */}
                <div className="text-sm text-slate-200 mt-2 flex items-center gap-3 flex-wrap">
                  <span className="flex items-center gap-1.5"><span className="text-slate-300 font-medium">Age:</span> <strong className="text-white font-bold">{activePatient.age} yrs</strong></span>
                  <span className="text-slate-500">•</span>
                  <span className="flex items-center gap-1.5"><span className="text-slate-300 font-medium">DOB:</span> <strong className="text-white font-bold">{activePatient.dob || "N/A"}</strong></span>
                  <span className="text-slate-500">•</span>
                  <span className="flex items-center gap-1.5"><span className="text-slate-300 font-medium">Gender:</span> <strong className="text-white font-bold">{activePatient.gender}</strong></span>
                  <span className="text-slate-500">•</span>
                  <span className="flex items-center gap-1.5"><span className="text-slate-300 font-medium">Phone:</span> <strong className="text-white font-bold">{activePatient.phone}</strong></span>
                  <span className="text-slate-500">•</span>
                  <span className="flex items-center gap-1.5"><span className="text-slate-300 font-medium">Room:</span> <strong className="text-white font-bold">{activePatient.roomNumber || "N/A"}</strong></span>
                </div>
              </div>
            </div>

            {/* Blood group, Department, Doctor assigned - High Contrast Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-center min-w-[90px]">
                <span className="text-xs uppercase font-bold text-slate-200 block">Blood Group</span>
                <span className="text-base font-extrabold text-rose-300 mt-0.5 block">{activePatient.bloodGroup || "N/A"}</span>
              </div>
              <div className="px-4 py-2 rounded-lg bg-sky-500/15 border border-sky-500/30 text-center min-w-[110px]">
                <span className="text-xs uppercase font-bold text-slate-200 block">Department</span>
                <span className="text-base font-extrabold text-cyan-300 mt-0.5 block">{activePatient.department || "General"}</span>
              </div>
              <div className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-center min-w-[130px]">
                <span className="text-xs uppercase font-bold text-slate-200 block">Doctor</span>
                <span className="text-base font-extrabold text-emerald-300 truncate max-w-[160px] mt-0.5 block" title={activePatient.doctorAssigned}>
                  {activePatient.doctorAssigned || "Unassigned"}
                </span>
              </div>
            </div>
          </div>

          {/* Clinical Alerts Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-border">
            <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-start gap-2.5">
              <span className="text-amber-300 font-bold text-sm shrink-0">⚠️ Documented Allergies:</span>
              <span className="text-sm font-semibold text-white">
                {activePatient.allergies || "None Reported"}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-start gap-2.5">
              <span className="text-cyan-300 font-bold text-sm shrink-0">🩺 Existing Chronic Diagnoses:</span>
              <span className="text-sm font-semibold text-white">
                {activePatient.existingConditions || "No chronic conditions documented"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center text-slate-200 font-medium">
          No patient selected. Please select a patient above.
        </div>
      )}

      {/* TIMELINE CONTROLS & FILTER */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {["All", "Consultation", "Discharge Summary", "Post-Op Review", "Routine Checkup"].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-1.5 rounded-md text-sm font-semibold transition-all ${
                  filterType === type
                    ? "bg-brand-primary text-slate-950 font-bold shadow-sm"
                    : "bg-surface-subtle text-slate-200 hover:text-white border border-border"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <IconSearch className="w-4 h-4 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search in patient notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-9 w-full text-sm text-white"
            />
          </div>
        </div>
      </div>

      {/* MEDICAL RECORDS TIMELINE */}
      <div className="space-y-4">
        {patientRecords.length === 0 ? (
          <div className="card p-12 text-center">
            <IconFileText className="w-12 h-12 mx-auto text-slate-400 mb-3 opacity-60" />
            <h3 className="text-xl font-bold text-white">No Clinical Records Found</h3>
            <p className="text-sm text-slate-200 mt-1 max-w-md mx-auto">
              There are no medical notes or consultation records logged for {activePatient?.name || "this patient"} under the selected filter.
            </p>
            <button
              onClick={handleOpenAdd}
              className="btn btn-primary btn-sm mt-4 font-semibold"
            >
              Add First Clinical Record
            </button>
          </div>
        ) : (
          patientRecords.map((rec) => (
            <div key={rec.id} className="card p-5 hover:shadow-md transition-shadow relative border border-border">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="badge badge-info">{rec.recordType || "Consultation"}</span>
                    <span className="text-sm text-slate-200 font-medium flex items-center gap-1.5">
                      <IconCalendar className="w-4 h-4 text-cyan-300" />
                      <span>{rec.date}</span>
                    </span>
                    <span className="font-mono text-xs text-slate-300 bg-surface-subtle px-2 py-0.5 rounded border border-border">{rec.id}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1.5">{rec.diagnosis}</h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-base font-bold text-white">{rec.doctorName}</div>
                    <div className="text-sm text-cyan-300 font-semibold">{rec.doctorSpecialty || "Specialist"}</div>
                  </div>

                  <div className="flex items-center gap-1.5 border-l border-border pl-3">
                    <button
                      onClick={() => handleOpenEdit(rec)}
                      className="btn btn-secondary btn-sm p-2 text-amber-300 hover:text-amber-200"
                      title="Edit Clinical Record"
                    >
                      <IconEdit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingRecord(rec)}
                      className="btn btn-secondary btn-sm p-2 text-rose-400 hover:text-rose-300"
                      title="Delete Record"
                    >
                      <IconTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Vitals Strip */}
              {rec.vitals && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-3.5 bg-surface-subtle p-3.5 rounded-lg text-sm border border-border">
                  <div>
                    <span className="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-0.5">Blood Pressure:</span>
                    <span className="font-bold text-white text-base">{rec.vitals.bp || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-0.5">Heart Rate:</span>
                    <span className="font-bold text-white text-base">{rec.vitals.heartRate || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-0.5">Temperature:</span>
                    <span className="font-bold text-white text-base">{rec.vitals.temperature || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-300 text-xs font-semibold uppercase tracking-wider block mb-0.5">Oxygen (SpO2):</span>
                    <span className="font-bold text-white text-base">{rec.vitals.spo2 || "N/A"}</span>
                  </div>
                </div>
              )}

              {/* Clinical Details */}
              <div className="space-y-2.5 text-sm text-slate-200 my-3.5 leading-relaxed">
                {rec.symptoms && (
                  <div>
                    <strong className="text-white font-bold">Chief Symptoms: </strong>
                    <span className="text-slate-200">{rec.symptoms}</span>
                  </div>
                )}
                {rec.treatment && (
                  <div>
                    <strong className="text-white font-bold">Treatment Protocol: </strong>
                    <span className="text-slate-200">{rec.treatment}</span>
                  </div>
                )}
                {rec.clinicalNotes && (
                  <div>
                    <strong className="text-white font-bold">Physician Notes: </strong>
                    <span className="text-slate-200">{rec.clinicalNotes}</span>
                  </div>
                )}
                {rec.labResults && (
                  <div>
                    <strong className="text-white font-bold">Laboratory & Diagnostics: </strong>
                    <span className="text-slate-200">{rec.labResults}</span>
                  </div>
                )}
              </div>

              {/* Prescriptions & Follow up */}
              {((rec.prescriptions && rec.prescriptions.length > 0) || rec.followUpDate) && (
                <div className="pt-3 border-t border-dashed border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-sm">
                  <div>
                    <strong className="text-white font-bold">Prescribed Medications: </strong>
                    <span className="font-mono text-emerald-300 font-semibold">
                      {Array.isArray(rec.prescriptions) ? rec.prescriptions.join("; ") : rec.prescriptions}
                    </span>
                  </div>
                  {rec.followUpDate && (
                    <span className="badge badge-warning self-start sm:self-auto text-xs font-bold">
                      Follow-up: {rec.followUpDate}
                    </span>
                  )}
                </div>
              )}

              <div className="text-xs text-slate-300 text-right mt-3 font-medium">
                Authored by <span className="text-white font-semibold">{rec.authorName || rec.doctorName}</span> ({rec.authorRole || "Attending Physician"}) • Verified EHR Entry
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL 1: ADD / EDIT MEDICAL RECORD */}
      {(showAddModal || editingRecord) && (
        <div className="modal-backdrop" onClick={() => { setShowAddModal(false); setEditingRecord(null); }}>
          <div className="modal-card max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingRecord ? `Edit Clinical Record: ${editingRecord.id}` : `Add Medical Record for ${activePatient?.name}`}
                </h2>
                <p className="text-sm text-slate-200 mt-0.5">
                  Update clinical diagnoses, vitals, prescriptions, and physician notes.
                </p>
              </div>
              <button
                onClick={() => { setShowAddModal(false); setEditingRecord(null); }}
                className="btn-icon"
              >
                <IconX className="w-5 h-5 text-slate-300 hover:text-white" />
              </button>
            </div>

            <form onSubmit={editingRecord ? handleEditSubmit : handleAddSubmit} className="space-y-4 my-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="form-label">Record Type</label>
                  <select
                    value={recordForm.recordType}
                    onChange={(e) => setRecordForm({ ...recordForm, recordType: e.target.value })}
                    className="input w-full text-white"
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                    <option value="Post-Op Review">Post-Op Review</option>
                    <option value="Pediatric Consultation">Pediatric Consultation</option>
                    <option value="Routine Checkup">Routine Checkup</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Consultation Date</label>
                  <input
                    type="date"
                    value={recordForm.date}
                    onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
                    className="input w-full text-white"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Attending Doctor</label>
                  <select
                    value={recordForm.doctorId}
                    onChange={(e) => handleDoctorChange(e.target.value)}
                    className="input w-full text-white"
                  >
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.department})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Clinical Diagnosis *</label>
                <input
                  type="text"
                  value={recordForm.diagnosis}
                  onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                  className="input w-full text-white"
                  placeholder="e.g. Stage 1 Essential Hypertension & Sinus Tachycardia"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Symptoms / Complaint</label>
                  <input
                    type="text"
                    value={recordForm.symptoms}
                    onChange={(e) => setRecordForm({ ...recordForm, symptoms: e.target.value })}
                    className="input w-full text-white"
                    placeholder="e.g. Occasional dizziness, exertional palpitations"
                  />
                </div>
                <div>
                  <label className="form-label">Treatment Protocol</label>
                  <input
                    type="text"
                    value={recordForm.treatment}
                    onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })}
                    className="input w-full text-white"
                    placeholder="e.g. DASH dietary regimen, 24h monitoring"
                  />
                </div>
              </div>

              {/* Vitals Grid */}
              <div className="p-3.5 bg-surface-subtle rounded-lg space-y-2.5 border border-border">
                <label className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Vital Signs at Consultation</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="text-xs text-slate-300 font-semibold mb-1 block">Blood Pressure</label>
                    <input
                      type="text"
                      value={recordForm.bp}
                      onChange={(e) => setRecordForm({ ...recordForm, bp: e.target.value })}
                      className="input w-full text-sm text-white"
                      placeholder="120/80 mmHg"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-semibold mb-1 block">Heart Rate</label>
                    <input
                      type="text"
                      value={recordForm.heartRate}
                      onChange={(e) => setRecordForm({ ...recordForm, heartRate: e.target.value })}
                      className="input w-full text-sm text-white"
                      placeholder="72 bpm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-semibold mb-1 block">Temperature</label>
                    <input
                      type="text"
                      value={recordForm.temperature}
                      onChange={(e) => setRecordForm({ ...recordForm, temperature: e.target.value })}
                      className="input w-full text-sm text-white"
                      placeholder="98.6 °F"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-semibold mb-1 block">Oxygen (SpO2)</label>
                    <input
                      type="text"
                      value={recordForm.spo2}
                      onChange={(e) => setRecordForm({ ...recordForm, spo2: e.target.value })}
                      className="input w-full text-sm text-white"
                      placeholder="99%"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="form-label">Clinical Observations & Doctor Notes</label>
                <textarea
                  value={recordForm.clinicalNotes}
                  onChange={(e) => setRecordForm({ ...recordForm, clinicalNotes: e.target.value })}
                  className="input w-full text-white"
                  rows={3}
                  placeholder="Detailed notes on patient response, physical exam findings, and clinical reasoning..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Prescribed Medications (comma-separated)</label>
                  <input
                    type="text"
                    value={recordForm.prescriptions}
                    onChange={(e) => setRecordForm({ ...recordForm, prescriptions: e.target.value })}
                    className="input w-full text-white"
                    placeholder="e.g. Lisinopril 10mg daily, Aspirin 81mg"
                  />
                </div>
                <div>
                  <label className="form-label">Follow-up Date / Advice</label>
                  <input
                    type="text"
                    value={recordForm.followUpDate}
                    onChange={(e) => setRecordForm({ ...recordForm, followUpDate: e.target.value })}
                    className="input w-full text-white"
                    placeholder="e.g. 2026-09-15 or 'In 2 Weeks'"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Diagnostics / Lab Findings</label>
                <input
                  type="text"
                  value={recordForm.labResults}
                  onChange={(e) => setRecordForm({ ...recordForm, labResults: e.target.value })}
                  className="input w-full text-white"
                  placeholder="e.g. ECG normal sinus rhythm, CBC unremarkable"
                />
              </div>

              <div className="modal-footer border-t border-border pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingRecord(null); }}
                  className="btn btn-secondary text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary font-semibold"
                >
                  {editingRecord ? "Save Changes" : "Save Record to EHR"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE CONFIRMATION */}
      <ConfirmationModal
        isOpen={!!deletingRecord}
        onClose={() => setDeletingRecord(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete Medical Record ${deletingRecord?.id}`}
        message={`Are you sure you want to remove the medical record '${deletingRecord?.diagnosis}' for ${deletingRecord?.patientName}? This action cannot be undone.`}
        confirmText="Delete Record"
        type="danger"
      />

      {/* MODAL 3: PRINTABLE MEDICAL SUMMARY */}
      {showPrintModal && activePatient && (
        <div className="modal-backdrop" onClick={() => setShowPrintModal(false)}>
          <div className="modal-card max-w-2xl max-h-[90vh] overflow-y-auto bg-white text-black p-8 font-sans" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">MediCare Health System</h1>
                <p className="text-xs text-gray-500">Official Electronic Health Record (EHR) Summary</p>
              </div>
              <div className="text-right text-xs text-gray-500">
                <div>Generated: {new Date().toLocaleDateString()}</div>
                <div>Status: Confidential Medical Record</div>
              </div>
            </div>

            <div className="border p-4 rounded mb-6 bg-gray-50">
              <h2 className="text-base font-bold text-gray-800 mb-2">Patient Information</h2>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                <div>Name: <strong>{activePatient.name}</strong></div>
                <div>ID: <strong>{activePatient.id}</strong></div>
                <div>Age / Gender: <strong>{activePatient.age} yrs / {activePatient.gender}</strong></div>
                <div>Blood Group: <strong>{activePatient.bloodGroup}</strong></div>
                <div>Documented Allergies: <strong className="text-red-600">{activePatient.allergies}</strong></div>
                <div>Existing Conditions: <strong>{activePatient.existingConditions}</strong></div>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-base font-bold text-gray-800 mb-3 border-b pb-1">Clinical Visit History ({patientRecords.length} entries)</h2>
              <div className="space-y-4">
                {patientRecords.map((r, i) => (
                  <div key={r.id || i} className="border-b pb-3 text-xs">
                    <div className="flex justify-between font-bold text-gray-900 mb-1">
                      <span>{r.date} — {r.diagnosis}</span>
                      <span className="text-gray-600">{r.doctorName}</span>
                    </div>
                    <div className="text-gray-700 mb-1">Treatment: {r.treatment}</div>
                    <div className="text-gray-700 mb-1">Physician Notes: {r.clinicalNotes}</div>
                    {r.prescriptions && r.prescriptions.length > 0 && (
                      <div className="text-gray-900 font-semibold">
                        Medications: {Array.isArray(r.prescriptions) ? r.prescriptions.join(", ") : r.prescriptions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-4 text-xs text-gray-500">
              <span>Authorized Signature: _______________________</span>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-blue-600 text-white font-bold rounded shadow hover:bg-blue-700"
                >
                  Print Summary
                </button>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 font-bold rounded hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
