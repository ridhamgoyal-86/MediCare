import React, { useState, useMemo } from "react";
import { useHospital } from "../../context/HospitalContext";
import { useAuth } from "../../context/AuthContext";
import { ConfirmationModal } from "../common/ConfirmationModal";
import {
  IconCalendar,
  IconClock,
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCheck,
  IconX,
  IconStethoscope,
  IconUsers,
  IconFileText,
  IconAlertCircle,
  IconCheckCircle,
  IconHeartPulse
} from "../common/Icons";

const TIME_SLOTS = [
  "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM"
];

export const AppointmentManagementView = ({
  preselectedPatient = null,
  preselectedDoctor = null,
  initialOpenSchedule = false
}) => {
  const {
    appointments,
    doctors,
    patients,
    addAppointment,
    updateAppointment,
    cancelAppointment,
    completeAppointment,
    checkAppointmentConflict
  } = useHospital();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All"); // All | Today | Upcoming | Past
  const [sortBy, setSortBy] = useState("date-asc");

  // Modals
  const [showScheduleModal, setShowScheduleModal] = useState(() => Boolean(initialOpenSchedule || preselectedDoctor));
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [cancellingAppointment, setCancellingAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [completingAppointment, setCompletingAppointment] = useState(null);

  // Consultation completion form state (syncs to EHR)
  const [consultDiagnosis, setConsultDiagnosis] = useState("");
  const [consultTreatment, setConsultTreatment] = useState("");
  const [consultNotes, setConsultNotes] = useState("");
  const [consultPrescription, setConsultPrescription] = useState("");

  // Schedule / Edit Form state
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const defaultDoc = preselectedDoctor || doctors[0] || {};
  const [formData, setFormData] = useState({
    patientId: preselectedPatient?.id || (patients[0]?.id || "PAT-1001"),
    patientName: preselectedPatient?.name || (patients[0]?.name || ""),
    doctorId: defaultDoc.id || "DOC-2001",
    doctorName: defaultDoc.name || "",
    department: defaultDoc.department || "Cardiology",
    date: tomorrowStr,
    time: defaultDoc.availableSlots?.[0] || "10:00 AM",
    type: "Consultation",
    reason: preselectedDoctor ? `Consultation with ${preselectedDoctor.name} (${preselectedDoctor.specialization})` : "General Consultation & Checkup",
    notes: ""
  });
  const [formConflictWarning, setFormConflictWarning] = useState("");

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = appointments.length;
    const scheduled = appointments.filter(a => a.status === "Scheduled").length;
    const confirmed = appointments.filter(a => a.status === "Confirmed").length;
    const completed = appointments.filter(a => a.status === "Completed").length;
    const cancelled = appointments.filter(a => a.status === "Cancelled").length;
    return { total, scheduled, confirmed, completed, cancelled };
  }, [appointments]);

  // Filtered & Sorted Appointments
  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((apt) => {
        const matchesSearch =
          apt.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          apt.department?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === "All" || apt.status === statusFilter;
        const matchesDoctor = doctorFilter === "All" || apt.doctorId === doctorFilter || apt.doctorName === doctorFilter;

        let matchesDate = true;
        if (dateFilter === "Today") {
          matchesDate = apt.date === todayStr;
        } else if (dateFilter === "Upcoming") {
          matchesDate = apt.date >= todayStr && apt.status !== "Completed" && apt.status !== "Cancelled";
        } else if (dateFilter === "Past") {
          matchesDate = apt.date < todayStr || apt.status === "Completed";
        }

        return matchesSearch && matchesStatus && matchesDoctor && matchesDate;
      })
      .sort((a, b) => {
        if (sortBy === "date-asc") return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
        if (sortBy === "date-desc") return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
        if (sortBy === "patient") return (a.patientName || "").localeCompare(b.patientName || "");
        if (sortBy === "doctor") return (a.doctorName || "").localeCompare(b.doctorName || "");
        return 0;
      });
  }, [appointments, searchTerm, statusFilter, doctorFilter, dateFilter, sortBy, todayStr]);

  const handleOpenSchedule = (initialPatient = null) => {
    const pat = initialPatient || preselectedPatient || patients[0];
    const doc = doctors[0];
    setFormData({
      patientId: pat?.id || "",
      patientName: pat?.name || "",
      doctorId: doc?.id || "",
      doctorName: doc?.name || "",
      department: doc?.department || "Cardiology",
      date: tomorrowStr,
      time: "10:00 AM",
      type: "Consultation",
      reason: "General Consultation & Checkup",
      notes: ""
    });
    setFormConflictWarning("");
    setShowScheduleModal(true);
  };

  const handlePatientSelectChange = (e) => {
    const selectedPid = e.target.value;
    const pat = patients.find(p => p.id === selectedPid);
    setFormData(prev => ({
      ...prev,
      patientId: selectedPid,
      patientName: pat ? pat.name : prev.patientName
    }));
  };

  const handleDoctorSelectChange = (e) => {
    const selectedDocId = e.target.value;
    const doc = doctors.find(d => d.id === selectedDocId);
    setFormData(prev => {
      const updated = {
        ...prev,
        doctorId: selectedDocId,
        doctorName: doc ? doc.name : prev.doctorName,
        department: doc?.department || prev.department
      };
      // Check conflict immediately
      const conflict = checkAppointmentConflict(selectedDocId, updated.date, updated.time);
      if (conflict) {
        setFormConflictWarning(`Dr. ${doc?.name || "Doctor"} already has a booking at ${updated.time} on ${updated.date}. Please pick another time.`);
      } else {
        setFormConflictWarning("");
      }
      return updated;
    });
  };

  const handleTimeSlotChange = (time) => {
    setFormData(prev => {
      const updated = { ...prev, time };
      const conflict = checkAppointmentConflict(prev.doctorId, prev.date, time, editingAppointment?.id);
      if (conflict) {
        setFormConflictWarning(`Warning: Selected slot ${time} on ${prev.date} is already reserved for this doctor.`);
      } else {
        setFormConflictWarning("");
      }
      return updated;
    });
  };

  const handleDateChange = (date) => {
    setFormData(prev => {
      const updated = { ...prev, date };
      const conflict = checkAppointmentConflict(prev.doctorId, date, prev.time, editingAppointment?.id);
      if (conflict) {
        setFormConflictWarning(`Warning: Selected slot ${prev.time} on ${date} is already booked.`);
      } else {
        setFormConflictWarning("");
      }
      return updated;
    });
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    const conflict = checkAppointmentConflict(formData.doctorId, formData.date, formData.time);
    if (conflict) {
      setFormConflictWarning("This doctor already has a booked appointment at this exact date and time. Please pick another slot.");
      return;
    }

    const res = addAppointment(formData);
    if (res && res.success) {
      setShowScheduleModal(false);
    }
  };

  const handleOpenEdit = (apt) => {
    setEditingAppointment(apt);
    setFormData({
      patientId: apt.patientId || "",
      patientName: apt.patientName || "",
      doctorId: apt.doctorId || "",
      doctorName: apt.doctorName || "",
      department: apt.department || "",
      date: apt.date || tomorrowStr,
      time: apt.time || "10:00 AM",
      type: apt.type || "Consultation",
      reason: apt.reason || "",
      notes: apt.notes || "",
      status: apt.status || "Scheduled"
    });
    setFormConflictWarning("");
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingAppointment) return;

    // Check conflict excluding this appointment
    const conflict = checkAppointmentConflict(formData.doctorId, formData.date, formData.time, editingAppointment.id);
    if (conflict) {
      setFormConflictWarning("Selected date/time conflicts with another booking for this doctor.");
      return;
    }

    updateAppointment(editingAppointment.id, formData);
    setEditingAppointment(null);
  };

  const handleConfirmCancel = () => {
    if (cancellingAppointment) {
      cancelAppointment(cancellingAppointment.id, cancelReason || "Cancelled by patient / hospital admin");
      setCancellingAppointment(null);
      setCancelReason("");
    }
  };

  const handleOpenComplete = (apt) => {
    setCompletingAppointment(apt);
    setConsultDiagnosis(`Evaluated for ${apt.reason || "routine consultation"}`);
    setConsultTreatment("Prescribed standard therapeutic protocol and follow-up in 2 weeks.");
    setConsultNotes(`Patient ${apt.patientName} attended scheduled consultation on ${apt.date}. Vital signs stable, condition assessed.`);
    setConsultPrescription("");
  };

  const handleConfirmComplete = (e) => {
    e.preventDefault();
    if (!completingAppointment) return;

    const consultationData = {
      patientId: completingAppointment.patientId,
      patientName: completingAppointment.patientName,
      doctorId: completingAppointment.doctorId,
      doctorName: completingAppointment.doctorName,
      doctorSpecialty: completingAppointment.department,
      diagnosis: consultDiagnosis,
      symptoms: completingAppointment.reason,
      treatment: consultTreatment,
      clinicalNotes: consultNotes,
      prescriptions: consultPrescription ? [consultPrescription] : []
    };

    completeAppointment(completingAppointment.id, consultationData);
    setCompletingAppointment(null);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Scheduled":
        return <span className="badge badge-info flex items-center gap-1"><IconClock className="w-3 h-3" /> Scheduled</span>;
      case "Confirmed":
        return <span className="badge badge-primary flex items-center gap-1"><IconCheck className="w-3 h-3" /> Confirmed</span>;
      case "Completed":
        return <span className="badge badge-success flex items-center gap-1"><IconCheckCircle className="w-3 h-3" /> Completed</span>;
      case "Cancelled":
        return <span className="badge badge-danger flex items-center gap-1"><IconX className="w-3 h-3" /> Cancelled</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-main">Clinical Appointment Scheduling</h1>
            <span className="badge badge-primary">{appointments.length} Appointments</span>
          </div>
          <p className="text-sm text-muted mt-1">
            Coordinate outpatient consultations, follow-ups, and diagnostic review queues.
          </p>
        </div>

        <button
          onClick={() => handleOpenSchedule()}
          className="btn btn-primary shadow-sm flex items-center gap-2 self-start md:self-auto"
        >
          <IconPlus className="w-4 h-4" />
          <span>Book New Appointment</span>
        </button>
      </div>

      {/* METRIC CHIPS */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div
          onClick={() => setStatusFilter("All")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "All" ? "border-brand-primary ring-1 ring-brand-primary bg-sky-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-muted uppercase">Total</div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.total}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Scheduled")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Scheduled" ? "border-sky-500 ring-1 ring-sky-500 bg-sky-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-sky-500 uppercase flex items-center justify-between">
            <span>Scheduled</span>
            <span className="w-2 h-2 rounded-full bg-sky-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.scheduled}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Confirmed")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Confirmed" ? "border-indigo-500 ring-1 ring-indigo-500 bg-indigo-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-indigo-500 uppercase flex items-center justify-between">
            <span>Confirmed</span>
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.confirmed}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Completed")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Completed" ? "border-emerald-500 ring-1 ring-emerald-500 bg-emerald-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-emerald-500 uppercase flex items-center justify-between">
            <span>Completed</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.completed}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Cancelled")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Cancelled" ? "border-rose-500 ring-1 ring-rose-500 bg-rose-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-rose-500 uppercase flex items-center justify-between">
            <span>Cancelled</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.cancelled}</div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <IconSearch className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by patient name, doctor, reason, or appointment ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-9 w-full"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-main"
              >
                <IconX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by Doctor"
            >
              <option value="All">All Doctors</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.department || d.specialization})</option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by timeline"
            >
              <option value="All">All Dates</option>
              <option value="Today">Today Only</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Past">Past / Finished</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Sort by"
            >
              <option value="date-asc">Date & Time (Earliest First)</option>
              <option value="date-desc">Date & Time (Latest First)</option>
              <option value="patient">Patient Name</option>
              <option value="doctor">Doctor Name</option>
            </select>
          </div>
        </div>

        {/* Active Filter Tags */}
        {(searchTerm || statusFilter !== "All" || doctorFilter !== "All" || dateFilter !== "All") && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-border text-xs text-muted">
            <span>Active filters:</span>
            {searchTerm && <span className="badge badge-info">Search: "{searchTerm}"</span>}
            {statusFilter !== "All" && <span className="badge badge-info">Status: {statusFilter}</span>}
            {doctorFilter !== "All" && <span className="badge badge-info">Doctor filtered</span>}
            {dateFilter !== "All" && <span className="badge badge-info">Date: {dateFilter}</span>}
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
                setDoctorFilter("All");
                setDateFilter("All");
              }}
              className="text-brand-primary font-semibold hover:underline ml-2"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* APPOINTMENTS TABLE */}
      {filteredAppointments.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-surface-subtle flex items-center justify-center mx-auto text-muted mb-3">
            <IconCalendar className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-main">No Appointments Found</h3>
          <p className="text-sm text-muted mt-1 max-w-md mx-auto">
            {searchTerm || statusFilter !== "All" || doctorFilter !== "All"
              ? "No scheduled appointments matched your search criteria."
              : "No appointments are currently scheduled. Click 'Book New Appointment' to add one."}
          </p>
          {(searchTerm || statusFilter !== "All" || doctorFilter !== "All") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
                setDoctorFilter("All");
                setDateFilter("All");
              }}
              className="btn btn-secondary btn-sm mt-4"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-border text-xs font-semibold uppercase text-muted">
                  <th className="py-3 px-4">Appointment</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor & Dept</th>
                  <th className="py-3 px-4">Schedule Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-surface-subtle/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-brand-primary text-xs">{apt.id}</div>
                      <div className="text-xs text-muted font-medium">{apt.type || "Consultation"}</div>
                      <div className="text-xs text-main font-medium mt-0.5 truncate max-w-[200px]" title={apt.reason}>
                        {apt.reason || "General Visit"}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-main">{apt.patientName}</div>
                      <div className="text-xs text-muted font-mono">{apt.patientId || "Registered Patient"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-main flex items-center gap-1.5">
                        <IconStethoscope className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        <span>{apt.doctorName}</span>
                      </div>
                      <div className="text-xs text-muted">{apt.department || "General"}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-main flex items-center gap-1.5">
                        <IconCalendar className="w-3.5 h-3.5 text-muted" />
                        <span>{apt.date}</span>
                      </div>
                      <div className="text-xs text-muted flex items-center gap-1 mt-0.5">
                        <IconClock className="w-3 h-3 text-sky-500" />
                        <span className="font-medium text-sky-500">{apt.time}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(apt.status)}
                      {apt.cancellationReason && (
                        <div className="text-xs text-rose-500 mt-1 truncate max-w-[150px]" title={apt.cancellationReason}>
                          Reason: {apt.cancellationReason}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                          <button
                            onClick={() => handleOpenComplete(apt)}
                            className="btn btn-secondary btn-sm p-1.5 text-emerald-500 hover:bg-emerald-500/10"
                            title="Complete Consultation & Sync to EHR"
                          >
                            <IconCheckCircle className="w-4 h-4" />
                          </button>
                        )}

                        {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                          <button
                            onClick={() => handleOpenEdit(apt)}
                            className="btn btn-secondary btn-sm p-1.5 text-amber-500"
                            title="Edit Schedule / Slot"
                          >
                            <IconEdit className="w-4 h-4" />
                          </button>
                        )}

                        {apt.status !== "Cancelled" && apt.status !== "Completed" && (
                          <button
                            onClick={() => setCancellingAppointment(apt)}
                            className="btn btn-secondary btn-sm p-1.5 text-danger hover:bg-danger/10"
                            title="Cancel Appointment"
                          >
                            <IconX className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: SCHEDULE / BOOK APPOINTMENT */}
      {(showScheduleModal || editingAppointment) && (
        <div className="modal-backdrop" onClick={() => { setShowScheduleModal(false); setEditingAppointment(null); }}>
          <div className="modal-card max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-main">
                  {editingAppointment ? `Reschedule Appointment: ${editingAppointment.id}` : "Book New Clinical Appointment"}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Select patient, specialist physician, and verified open consultation slot.
                </p>
              </div>
              <button
                onClick={() => { setShowScheduleModal(false); setEditingAppointment(null); }}
                className="btn-icon"
              >
                <IconX className="w-5 h-5 text-muted hover:text-main" />
              </button>
            </div>

            <form onSubmit={editingAppointment ? handleEditSubmit : handleScheduleSubmit} className="space-y-4 my-4">
              {/* Conflict Alert Warning */}
              {formConflictWarning && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-medium flex items-center gap-2">
                  <IconAlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formConflictWarning}</span>
                </div>
              )}

              {/* Patient Selector */}
              <div>
                <label className="form-label">Select Patient *</label>
                <select
                  value={formData.patientId}
                  onChange={handlePatientSelectChange}
                  className="input w-full"
                  required
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) - {p.gender}, {p.age} yrs - {p.phone}
                    </option>
                  ))}
                </select>
              </div>

              {/* Doctor Selector */}
              <div>
                <label className="form-label">Attending Specialist / Doctor *</label>
                <select
                  value={formData.doctorId}
                  onChange={handleDoctorSelectChange}
                  className="input w-full"
                  required
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} • {d.department || d.specialization} (Fee: ${d.consultationFee || 150})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Appointment Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    min={todayStr}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Consultation Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="input w-full"
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Checkup">General Checkup</option>
                    <option value="Emergency">Urgent Care / Emergency</option>
                    <option value="Routine">Routine Health Audit</option>
                  </select>
                </div>
              </div>

              {/* Quick Time Slot Selector */}
              <div>
                <label className="form-label">Select Time Slot ({formData.time}) *</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1 border border-border rounded-lg">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = formData.time === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleTimeSlotChange(slot)}
                        className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-all ${
                          isSelected
                            ? "bg-brand-primary text-white shadow-sm"
                            : "bg-surface-subtle text-main hover:bg-surface-subtle/80 border border-border"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reason for Appointment */}
              <div>
                <label className="form-label">Chief Complaint / Reason for Visit *</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="input w-full"
                  placeholder="e.g. Recurrent headaches, post-surgery follow up, blood pressure check..."
                  required
                />
              </div>

              {/* Additional Clinical Notes */}
              <div>
                <label className="form-label">Preparation / Pre-Consultation Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input w-full"
                  rows={2}
                  placeholder="Notes for nursing staff or doctor prior to consultation..."
                />
              </div>

              {editingAppointment && (
                <div>
                  <label className="form-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input w-full"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              <div className="modal-footer border-t border-border pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setShowScheduleModal(false); setEditingAppointment(null); }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {editingAppointment ? "Save Reschedule" : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: COMPLETE CONSULTATION & RECORD TO EHR */}
      {completingAppointment && (
        <div className="modal-backdrop" onClick={() => setCompletingAppointment(null)}>
          <div className="modal-card max-w-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-3 flex items-center justify-between">
              <div>
                <div className="badge badge-success mb-1">Finish Consultation</div>
                <h2 className="text-xl font-bold text-main">
                  Complete Visit: {completingAppointment.patientName}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Doctor: {completingAppointment.doctorName} • {completingAppointment.date} at {completingAppointment.time}
                </p>
              </div>
              <button
                onClick={() => setCompletingAppointment(null)}
                className="btn-icon"
              >
                <IconX className="w-5 h-5 text-muted hover:text-main" />
              </button>
            </div>

            <form onSubmit={handleConfirmComplete} className="space-y-4 my-4">
              <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs text-sky-500 font-medium">
                💡 Submitting this consultation will mark the appointment as <strong>Completed</strong> and automatically sync the diagnosis, clinical notes, and prescription directly to {completingAppointment.patientName}'s permanent Electronic Health Record (EHR).
              </div>

              <div>
                <label className="form-label">Clinical Diagnosis *</label>
                <input
                  type="text"
                  value={consultDiagnosis}
                  onChange={(e) => setConsultDiagnosis(e.target.value)}
                  className="input w-full"
                  placeholder="e.g. Acute Sinusitis, Mild Hypertensive Episode..."
                  required
                />
              </div>

              <div>
                <label className="form-label">Recommended Treatment / Management Plan</label>
                <input
                  type="text"
                  value={consultTreatment}
                  onChange={(e) => setConsultTreatment(e.target.value)}
                  className="input w-full"
                  placeholder="e.g. Hydration, 5-day antibiotic regimen, salt restriction..."
                />
              </div>

              <div>
                <label className="form-label">Clinical Assessment & Notes</label>
                <textarea
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  className="input w-full"
                  rows={3}
                  placeholder="Detailed observations, vitals, patient response..."
                />
              </div>

              <div>
                <label className="form-label">Prescription (Optional)</label>
                <input
                  type="text"
                  value={consultPrescription}
                  onChange={(e) => setConsultPrescription(e.target.value)}
                  className="input w-full"
                  placeholder="e.g. Amoxicillin 500mg - 1 capsule tid x 7 days"
                />
              </div>

              <div className="modal-footer border-t border-border pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCompletingAppointment(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary bg-emerald-600 hover:bg-emerald-700"
                >
                  Mark Completed & Save to EHR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CANCEL APPOINTMENT */}
      {cancellingAppointment && (
        <div className="modal-backdrop" onClick={() => setCancellingAppointment(null)}>
          <div className="modal-card max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-main">Cancel Appointment</h2>
              <button onClick={() => setCancellingAppointment(null)} className="btn-icon">
                <IconX className="w-5 h-5 text-muted hover:text-main" />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <p className="text-sm text-main">
                Are you sure you want to cancel the appointment for <strong>{cancellingAppointment.patientName}</strong> with <strong>{cancellingAppointment.doctorName}</strong> on {cancellingAppointment.date} at {cancellingAppointment.time}?
              </p>
              <div>
                <label className="form-label">Cancellation Reason</label>
                <input
                  type="text"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="input w-full"
                  placeholder="e.g. Patient rescheduled, emergency unavailability..."
                />
              </div>
            </div>

            <div className="modal-footer border-t border-border pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancellingAppointment(null)}
                className="btn btn-secondary"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="btn btn-danger"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
