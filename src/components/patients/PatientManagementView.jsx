import React, { useState, useMemo } from "react";
import { useHospital } from "../../context/HospitalContext";
import { useAuth } from "../../context/AuthContext";
import { ConfirmationModal } from "../common/ConfirmationModal";
import {
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconFileText,
  IconCalendar,
  IconCheck,
  IconX,
  IconHeartPulse,
  IconUsers,
  IconStethoscope,
  IconBed,
  IconClock
} from "../common/Icons";

export const PatientManagementView = ({ onNavigateToMedicalHistory, onScheduleAppointmentForPatient }) => {
  const { patients, addPatient, updatePatient, deletePatient, doctors, beds } = useHospital();
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toLowerCase() === "admin";

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  const [sortBy, setSortBy] = useState("name");

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatientForView, setSelectedPatientForView] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    dob: "1995-01-01",
    gender: "Female",
    phone: "",
    email: "",
    bloodGroup: "O+",
    address: "",
    emergencyContact: "",
    allergies: "None Reported",
    existingConditions: "None",
    department: "General Medicine",
    status: "Outpatient",
    doctorAssigned: "Dr. Sarah Jenkins",
    roomNumber: "N/A"
  });
  const [formErrors, setFormErrors] = useState({});

  // Departments list derived from existing or defaults
  const departmentsList = useMemo(() => {
    const set = new Set(["General Medicine", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Oncology"]);
    patients.forEach(p => { if (p.department) set.add(p.department); });
    return Array.from(set);
  }, [patients]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = patients.length;
    const admitted = patients.filter(p => p.status === "Admitted").length;
    const outpatient = patients.filter(p => p.status === "Outpatient").length;
    const discharged = patients.filter(p => p.status === "Discharged").length;
    return { total, admitted, outpatient, discharged };
  }, [patients]);

  // Filtering & Sorting
  const filteredPatients = useMemo(() => {
    return patients
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.existingConditions?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.doctorAssigned?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === "All" || p.status === statusFilter;
        const matchesDept = deptFilter === "All" || p.department === deptFilter;
        const matchesBlood = bloodGroupFilter === "All" || p.bloodGroup === bloodGroupFilter;

        return matchesSearch && matchesStatus && matchesDept && matchesBlood;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "age") return (Number(a.age) || 0) - (Number(b.age) || 0);
        if (sortBy === "id") return a.id.localeCompare(b.id);
        if (sortBy === "status") return a.status.localeCompare(b.status);
        return 0;
      });
  }, [patients, searchTerm, statusFilter, deptFilter, bloodGroupFilter, sortBy]);

  const handleOpenAdd = () => {
    setFormData({
      name: "",
      age: "32",
      dob: "1994-06-15",
      gender: "Female",
      phone: "+1 (555) 234-5678",
      email: "",
      bloodGroup: "O+",
      address: "124 Parkview Ave, Metropolis",
      emergencyContact: "Emergency Contact - +1 (555) 998-1122",
      allergies: "None Reported",
      existingConditions: "None",
      department: "General Medicine",
      status: "Outpatient",
      doctorAssigned: doctors[0]?.name || "Dr. Sarah Jenkins",
      roomNumber: "N/A"
    });
    setFormErrors({});
    setShowAddModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingPatient(p);
    setFormData({
      name: p.name || "",
      age: p.age || "",
      dob: p.dob || "1995-01-01",
      gender: p.gender || "Female",
      phone: p.phone || "",
      email: p.email || "",
      bloodGroup: p.bloodGroup || "O+",
      address: p.address || "",
      emergencyContact: p.emergencyContact || "",
      allergies: p.allergies || "None Reported",
      existingConditions: p.existingConditions || "",
      department: p.department || "General Medicine",
      status: p.status || "Outpatient",
      doctorAssigned: p.doctorAssigned || "",
      roomNumber: p.roomNumber || "N/A"
    });
    setFormErrors({});
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Full name is required";
    if (!formData.age || Number(formData.age) <= 0 || Number(formData.age) > 130) {
      errors.age = "Valid age (1-130) is required";
    }
    if (!formData.phone.trim()) errors.phone = "Contact phone number is required";
    if (!formData.emergencyContact.trim()) errors.emergencyContact = "Emergency contact is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    addPatient({
      ...formData,
      age: Number(formData.age)
    });
    setShowAddModal(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    updatePatient(editingPatient.id, {
      ...formData,
      age: Number(formData.age)
    });
    setEditingPatient(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingPatient) {
      deletePatient(deletingPatient.id);
      setDeletingPatient(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "Admitted") return <span className="badge badge-danger">Admitted</span>;
    if (status === "Outpatient") return <span className="badge badge-info">Outpatient</span>;
    if (status === "Discharged") return <span className="badge badge-success">Discharged</span>;
    return <span className="badge">{status}</span>;
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-main">Patient Management Directory</h1>
            <span className="badge badge-info">{patients.length} Registered</span>
          </div>
          <p className="text-sm text-muted mt-1">
            Complete electronic registry of admitted inpatients, outpatients, and medical profiles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="btn btn-primary shadow-sm flex items-center gap-2"
          >
            <IconPlus className="w-4 h-4" />
            <span>Register New Patient</span>
          </button>
        </div>
      </div>

      {/* SUMMARY METRIC CHIPS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setStatusFilter("All")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "All" ? "border-brand-primary ring-1 ring-brand-primary bg-sky-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-muted uppercase">Total Patients</div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.total}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Admitted")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Admitted" ? "border-rose-500 ring-1 ring-rose-500 bg-rose-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-rose-500 uppercase flex items-center justify-between">
            <span>Admitted (Inpatients)</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.admitted}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Outpatient")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Outpatient" ? "border-sky-500 ring-1 ring-sky-500 bg-sky-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-sky-500 uppercase flex items-center justify-between">
            <span>Outpatients</span>
            <span className="w-2 h-2 rounded-full bg-sky-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.outpatient}</div>
        </div>

        <div
          onClick={() => setStatusFilter("Discharged")}
          className={`card p-3 cursor-pointer transition-all ${statusFilter === "Discharged" ? "border-emerald-500 ring-1 ring-emerald-500 bg-emerald-500/5" : "hover:border-border-focus"}`}
        >
          <div className="text-xs font-semibold text-emerald-500 uppercase flex items-center justify-between">
            <span>Discharged</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-main mt-0.5">{metrics.discharged}</div>
        </div>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <IconSearch className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, ID, phone, condition, doctor..."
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

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by admission status"
            >
              <option value="All">All Statuses</option>
              <option value="Admitted">Admitted</option>
              <option value="Outpatient">Outpatient</option>
              <option value="Discharged">Discharged</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by department"
            >
              <option value="All">All Departments</option>
              {departmentsList.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={bloodGroupFilter}
              onChange={(e) => setBloodGroupFilter(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Filter by blood group"
            >
              <option value="All">All Blood Groups</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input py-1.5 px-3 text-sm"
              title="Sort by"
            >
              <option value="name">Sort by Name</option>
              <option value="age">Sort by Age</option>
              <option value="id">Sort by Patient ID</option>
              <option value="status">Sort by Status</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 text-xs font-semibold ${viewMode === "table" ? "bg-brand-primary text-white" : "bg-surface hover:bg-surface-subtle"}`}
                title="Table View"
              >
                Table
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 text-xs font-semibold ${viewMode === "grid" ? "bg-brand-primary text-white" : "bg-surface hover:bg-surface-subtle"}`}
                title="Cards View"
              >
                Cards
              </button>
            </div>
          </div>
        </div>

        {/* Active Filters Display */}
        {(searchTerm || statusFilter !== "All" || deptFilter !== "All" || bloodGroupFilter !== "All") && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-border text-xs text-muted">
            <span>Active filters:</span>
            {searchTerm && (
              <span className="badge badge-info flex items-center gap-1">
                Keyword: "{searchTerm}"
                <IconX className="w-3 h-3 cursor-pointer" onClick={() => setSearchTerm("")} />
              </span>
            )}
            {statusFilter !== "All" && (
              <span className="badge badge-info flex items-center gap-1">
                Status: {statusFilter}
                <IconX className="w-3 h-3 cursor-pointer" onClick={() => setStatusFilter("All")} />
              </span>
            )}
            {deptFilter !== "All" && (
              <span className="badge badge-info flex items-center gap-1">
                Dept: {deptFilter}
                <IconX className="w-3 h-3 cursor-pointer" onClick={() => setDeptFilter("All")} />
              </span>
            )}
            {bloodGroupFilter !== "All" && (
              <span className="badge badge-info flex items-center gap-1">
                Blood: {bloodGroupFilter}
                <IconX className="w-3 h-3 cursor-pointer" onClick={() => setBloodGroupFilter("All")} />
              </span>
            )}
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
                setDeptFilter("All");
                setBloodGroupFilter("All");
              }}
              className="text-brand-primary font-semibold hover:underline ml-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* PATIENT LISTING */}
      {filteredPatients.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-surface-subtle flex items-center justify-center mx-auto text-muted mb-3">
            <IconUsers className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-main">No Patients Found</h3>
          <p className="text-sm text-muted mt-1 max-w-md mx-auto">
            {searchTerm || statusFilter !== "All" || deptFilter !== "All"
              ? "No patient records matched your active search criteria. Try modifying your filters or search terms."
              : "No patient records currently exist in the database. Click 'Register New Patient' above to add one."}
          </p>
          {(searchTerm || statusFilter !== "All" || deptFilter !== "All") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("All");
                setDeptFilter("All");
                setBloodGroupFilter("All");
              }}
              className="btn btn-secondary btn-sm mt-4"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-subtle border-b border-border text-xs font-semibold uppercase text-muted">
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Contact & Age</th>
                  <th className="py-3 px-4">Department & Doctor</th>
                  <th className="py-3 px-4">Blood & Vitals</th>
                  <th className="py-3 px-4">Status & Room</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-surface-subtle/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-sm shrink-0">
                          {patient.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-main hover:text-brand-primary cursor-pointer" onClick={() => setSelectedPatientForView(patient)}>
                            {patient.name}
                          </div>
                          <div className="text-xs text-muted flex items-center gap-1.5">
                            <span className="font-mono">{patient.id}</span>
                            <span>•</span>
                            <span>{patient.gender}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-main font-medium">{patient.phone}</div>
                      <div className="text-xs text-muted">{patient.age} yrs ({patient.dob || "N/A"})</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-main">{patient.department || "General"}</div>
                      <div className="text-xs text-muted flex items-center gap-1">
                        <IconStethoscope className="w-3 h-3 text-brand-primary" />
                        <span>{patient.doctorAssigned || "Unassigned"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-xs font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                        {patient.bloodGroup || "N/A"}
                      </span>
                      {patient.allergies && patient.allergies !== "None Reported" && (
                        <div className="text-xs text-amber-500 font-medium truncate max-w-[140px] mt-0.5" title={patient.allergies}>
                          ⚠️ {patient.allergies}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div>{getStatusBadge(patient.status)}</div>
                      <div className="text-xs text-muted mt-0.5 flex items-center gap-1">
                        <IconBed className="w-3 h-3" />
                        <span>{patient.roomNumber || "N/A"}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedPatientForView(patient)}
                          className="btn btn-secondary btn-sm p-1.5"
                          title="View Patient Dossier"
                        >
                          <IconFileText className="w-4 h-4 text-brand-primary" />
                        </button>

                        {onNavigateToMedicalHistory && (
                          <button
                            onClick={() => onNavigateToMedicalHistory(patient.id)}
                            className="btn btn-secondary btn-sm p-1.5"
                            title="Open Medical History / EHR"
                          >
                            <IconHeartPulse className="w-4 h-4 text-rose-500" />
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenEdit(patient)}
                          className="btn btn-secondary btn-sm p-1.5"
                          title="Edit Patient Information"
                        >
                          <IconEdit className="w-4 h-4 text-amber-500" />
                        </button>

                        <button
                          onClick={() => setDeletingPatient(patient)}
                          className="btn btn-secondary btn-sm p-1.5 text-danger hover:bg-danger/10"
                          title="Delete Patient Record"
                        >
                          <IconTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPatients.map((patient) => (
            <div key={patient.id} className="card p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-base shrink-0">
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <h3
                        className="font-bold text-main hover:text-brand-primary cursor-pointer line-clamp-1"
                        onClick={() => setSelectedPatientForView(patient)}
                      >
                        {patient.name}
                      </h3>
                      <div className="text-xs text-muted flex items-center gap-1.5 font-mono">
                        <span>{patient.id}</span>
                        <span>•</span>
                        <span>{patient.age} yrs • {patient.gender}</span>
                      </div>
                    </div>
                  </div>
                  <div>{getStatusBadge(patient.status)}</div>
                </div>

                <div className="space-y-2 text-xs border-y border-border py-3 my-3">
                  <div className="flex justify-between">
                    <span className="text-muted">Blood Group:</span>
                    <span className="font-bold text-rose-500">{patient.bloodGroup}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Department:</span>
                    <span className="font-medium text-main">{patient.department || "General"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Assigned Doctor:</span>
                    <span className="font-medium text-main">{patient.doctorAssigned || "None"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Room / Bed:</span>
                    <span className="font-medium text-main">{patient.roomNumber || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Phone:</span>
                    <span className="font-medium text-main">{patient.phone}</span>
                  </div>
                </div>

                {patient.existingConditions && (
                  <div className="text-xs bg-surface-subtle p-2 rounded mb-3">
                    <span className="text-muted font-medium">Condition: </span>
                    <span className="text-main font-medium">{patient.existingConditions}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedPatientForView(patient)}
                    className="btn btn-secondary btn-sm text-xs py-1 px-2.5"
                  >
                    View File
                  </button>
                  {onNavigateToMedicalHistory && (
                    <button
                      onClick={() => onNavigateToMedicalHistory(patient.id)}
                      className="btn btn-secondary btn-sm text-xs py-1 px-2.5 text-rose-500"
                    >
                      EHR
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(patient)}
                    className="btn btn-secondary btn-sm p-1.5"
                    title="Edit Patient"
                  >
                    <IconEdit className="w-3.5 h-3.5 text-amber-500" />
                  </button>
                  <button
                    onClick={() => setDeletingPatient(patient)}
                    className="btn btn-secondary btn-sm p-1.5 text-danger"
                    title="Delete Patient"
                  >
                    <IconTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL 1: VIEW PATIENT DOSSIER */}
      {selectedPatientForView && (
        <div className="modal-backdrop" onClick={() => setSelectedPatientForView(null)}>
          <div className="modal-card max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-lg">
                  {selectedPatientForView.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-main">{selectedPatientForView.name}</h2>
                  <div className="text-xs text-muted flex items-center gap-2 mt-0.5">
                    <span className="font-mono font-bold text-brand-primary">{selectedPatientForView.id}</span>
                    <span>•</span>
                    <span>{selectedPatientForView.gender}, {selectedPatientForView.age} yrs</span>
                    <span>•</span>
                    <span>Registered: {selectedPatientForView.registrationDate || "2026"}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedPatientForView(null)}
                className="btn-icon"
              >
                <IconX className="w-5 h-5 text-muted hover:text-main" />
              </button>
            </div>

            <div className="space-y-4 my-4">
              {/* Badges Bar */}
              <div className="flex flex-wrap items-center gap-2">
                {getStatusBadge(selectedPatientForView.status)}
                <span className="badge badge-info">{selectedPatientForView.department || "General"}</span>
                <span className="badge badge-danger">Blood: {selectedPatientForView.bloodGroup}</span>
                {selectedPatientForView.roomNumber !== "N/A" && (
                  <span className="badge badge-warning">Room: {selectedPatientForView.roomNumber}</span>
                )}
              </div>

              {/* Clinical Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-subtle p-4 rounded-xl">
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Phone Number</div>
                  <div className="text-sm font-medium text-main mt-0.5">{selectedPatientForView.phone || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Email Address</div>
                  <div className="text-sm font-medium text-main mt-0.5">{selectedPatientForView.email || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Residential Address</div>
                  <div className="text-sm font-medium text-main mt-0.5">{selectedPatientForView.address || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Emergency Contact</div>
                  <div className="text-sm font-medium text-rose-500 mt-0.5">{selectedPatientForView.emergencyContact || "N/A"}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Attending Doctor</div>
                  <div className="text-sm font-medium text-main mt-0.5">{selectedPatientForView.doctorAssigned || "Unassigned"}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted uppercase">Admission Date</div>
                  <div className="text-sm font-medium text-main mt-0.5">{selectedPatientForView.admissionDate || "N/A"}</div>
                </div>
              </div>

              {/* Medical Alerts & Conditions */}
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5">
                  <div className="text-xs font-bold text-amber-500 uppercase flex items-center gap-1.5 mb-1">
                    <span>⚠️ Documented Allergies</span>
                  </div>
                  <div className="text-sm font-medium text-main">
                    {selectedPatientForView.allergies || "None Reported"}
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-sky-500/30 bg-sky-500/5">
                  <div className="text-xs font-bold text-sky-500 uppercase flex items-center gap-1.5 mb-1">
                    <span>🩺 Existing Chronic Conditions & Diagnoses</span>
                  </div>
                  <div className="text-sm font-medium text-main">
                    {selectedPatientForView.existingConditions || "No chronic conditions on record"}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer border-t border-border pt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {onNavigateToMedicalHistory && (
                  <button
                    onClick={() => {
                      const pid = selectedPatientForView.id;
                      setSelectedPatientForView(null);
                      onNavigateToMedicalHistory(pid);
                    }}
                    className="btn btn-secondary btn-sm flex items-center gap-1.5 text-rose-500"
                  >
                    <IconHeartPulse className="w-4 h-4" />
                    <span>View Full EHR Timeline</span>
                  </button>
                )}
                {onScheduleAppointmentForPatient && (
                  <button
                    onClick={() => {
                      const p = selectedPatientForView;
                      setSelectedPatientForView(null);
                      onScheduleAppointmentForPatient(p);
                    }}
                    className="btn btn-secondary btn-sm flex items-center gap-1.5"
                  >
                    <IconCalendar className="w-4 h-4" />
                    <span>Book Appointment</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => setSelectedPatientForView(null)}
                className="btn btn-primary btn-sm"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT PATIENT FORM */}
      {(showAddModal || editingPatient) && (
        <div className="modal-backdrop" onClick={() => { setShowAddModal(false); setEditingPatient(null); }}>
          <div className="modal-card max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header border-b border-border pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-main">
                  {editingPatient ? `Edit Patient Profile: ${editingPatient.name}` : "Register New Patient"}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Enter patient demographics, emergency contact, and clinical details.
                </p>
              </div>
              <button
                onClick={() => { setShowAddModal(false); setEditingPatient(null); }}
                className="btn-icon"
              >
                <IconX className="w-5 h-5 text-muted hover:text-main" />
              </button>
            </div>

            <form onSubmit={editingPatient ? handleEditSubmit : handleAddSubmit} className="space-y-4 my-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`input w-full ${formErrors.name ? "border-danger" : ""}`}
                    placeholder="e.g. John Doe"
                    required
                  />
                  {formErrors.name && <p className="text-xs text-danger mt-1">{formErrors.name}</p>}
                </div>

                {/* Age & Gender */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="form-label">Age *</label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className={`input w-full ${formErrors.age ? "border-danger" : ""}`}
                      min="1"
                      max="130"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="input w-full"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`input w-full ${formErrors.phone ? "border-danger" : ""}`}
                    placeholder="+1 (555) 000-0000"
                    required
                  />
                  {formErrors.phone && <p className="text-xs text-danger mt-1">{formErrors.phone}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input w-full"
                    placeholder="patient@example.com"
                  />
                </div>

                {/* Blood Group & Status */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="form-label">Blood Group</label>
                    <select
                      value={formData.bloodGroup}
                      onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                      className="input w-full"
                    >
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="input w-full"
                    >
                      <option value="Outpatient">Outpatient</option>
                      <option value="Admitted">Admitted</option>
                      <option value="Discharged">Discharged</option>
                    </select>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="form-label">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="input w-full"
                  >
                    {departmentsList.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Assigned Doctor */}
                <div>
                  <label className="form-label">Assigned Attending Doctor</label>
                  <select
                    value={formData.doctorAssigned}
                    onChange={(e) => setFormData({ ...formData, doctorAssigned: e.target.value })}
                    className="input w-full"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.name}>{d.name} ({d.department || d.specialization})</option>
                    ))}
                  </select>
                </div>

                {/* Room / Bed */}
                <div>
                  <label className="form-label">Room / Bed Assignment</label>
                  <input
                    type="text"
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    className="input w-full"
                    placeholder="e.g. ICU-A (Bed 101) or N/A"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="form-label">Residential Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input w-full"
                  placeholder="Street Address, City, State"
                />
              </div>

              {/* Emergency Contact */}
              <div>
                <label className="form-label">Emergency Contact (Name, Relationship & Phone) *</label>
                <input
                  type="text"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  className={`input w-full ${formErrors.emergencyContact ? "border-danger" : ""}`}
                  placeholder="e.g. Jane Doe (Spouse) - +1 (555) 998-1122"
                  required
                />
                {formErrors.emergencyContact && <p className="text-xs text-danger mt-1">{formErrors.emergencyContact}</p>}
              </div>

              {/* Allergies & Existing Conditions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Documented Allergies</label>
                  <input
                    type="text"
                    value={formData.allergies}
                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                    className="input w-full"
                    placeholder="e.g. Penicillin, Peanuts (or 'None Reported')"
                  />
                </div>
                <div>
                  <label className="form-label">Chronic Conditions / Diagnosis</label>
                  <input
                    type="text"
                    value={formData.existingConditions}
                    onChange={(e) => setFormData({ ...formData, existingConditions: e.target.value })}
                    className="input w-full"
                    placeholder="e.g. Hypertension, Type 2 Diabetes"
                  />
                </div>
              </div>

              <div className="modal-footer border-t border-border pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingPatient(null); }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {editingPatient ? "Save Changes" : "Register Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: DELETE PATIENT */}
      <ConfirmationModal
        isOpen={!!deletingPatient}
        onClose={() => setDeletingPatient(null)}
        onConfirm={handleDeleteConfirm}
        title={`Delete Patient Record: ${deletingPatient?.name}`}
        message={`Are you sure you want to permanently remove patient ${deletingPatient?.name} (${deletingPatient?.id}) from the hospital database? Any bed assigned will be automatically released.`}
        confirmText="Permanently Delete Patient"
        type="danger"
      />
    </div>
  );
};
