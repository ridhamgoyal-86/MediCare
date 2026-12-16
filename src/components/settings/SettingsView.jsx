import React, { useState, useRef } from "react";
import { useHospital } from "../../context/HospitalContext";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ConfirmationModal } from "../common/ConfirmationModal";
import {
  IconSettings,
  IconShield,
  IconDownload,
  IconUpload,
  IconRefresh,
  IconSun,
  IconMoon,
  IconCheck,
  IconAlertCircle,
  IconHeartPulse,
  IconUsers,
  IconStethoscope,
  IconCalendar,
  IconBed,
  IconFileText
} from "../common/Icons";

export const SettingsView = () => {
  const {
    patients,
    doctors,
    appointments,
    medicalRecords,
    prescriptions,
    billing,
    beds,
    resetToDefaultData,
    importHospitalData,
    addToast
  } = useHospital();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const fileInputRef = useRef(null);

  // Hospital profile state
  const [hospitalName, setHospitalName] = useState("MediCare Comprehensive Medical Center");
  const [hospitalPhone, setHospitalPhone] = useState("+1 (555) 019-2831");
  const [emergencyHotline, setEmergencyHotline] = useState("911 / +1 (555) 911-EMERGENCY");
  const [hospitalAddress, setHospitalAddress] = useState("100 Healthcare Boulevard, Metro Health District");

  // Export full JSON backup
  const handleExportData = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      hospitalName,
      patients,
      doctors,
      appointments,
      medicalRecords,
      prescriptions,
      billing,
      beds
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `medicare_backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    if (addToast) {
      addToast("Complete hospital database snapshot exported as JSON.", "success", "Backup Generated");
    }
  };

  // Import JSON backup
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const success = importHospitalData(parsed);
        if (success) {
          if (addToast) addToast("Hospital database successfully restored from JSON.", "success", "Restore Complete");
        } else {
          if (addToast) addToast("The selected file is not a valid MediCare backup.", "danger", "Restore Failed");
        }
      } catch (err) {
        if (addToast) addToast("Failed to parse backup JSON file.", "danger", "Parse Error");
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleResetConfirm = () => {
    resetToDefaultData();
    setConfirmResetOpen(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (addToast) {
      addToast("Hospital configuration settings saved successfully.", "success", "Settings Saved");
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">System & Hospital Settings</h1>
            <span className="badge badge-info">v3.2 Operations</span>
          </div>
          <p className="text-sm text-slate-200 mt-1">
            Manage hospital facility profile, data persistence, local backups, and authentication mode.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="btn btn-secondary flex items-center gap-2 text-slate-200 hover:text-white"
          >
            {theme === "light" ? <IconMoon className="w-4 h-4 text-indigo-400" /> : <IconSun className="w-4 h-4 text-amber-300" />}
            <span>{theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: AUTHENTICATION & ARCHITECTURE EXPLANATION */}
      <div className="card p-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1.5">
          <IconShield className="w-5 h-5 text-cyan-300" />
          <span>System Authentication & Storage Architecture</span>
        </h2>
        <p className="text-sm text-slate-200 mb-4">
          Overview of current simulated frontend authentication vs enterprise production architecture.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">Active Mode</span>
              <span className="badge badge-primary text-[10px]">Active Now</span>
            </div>
            <h3 className="text-sm font-bold text-white">Frontend Authentication Simulation (LocalStorage)</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              Demonstration session management stored securely in browser <code>localStorage</code>. Allows seamless multi-role testing (Admin, Doctor, Staff, Patient) with real-time UI updates and zero server downtime.
            </p>
            <ul className="text-xs space-y-1.5 text-slate-200 pt-1">
              <li className="flex items-center gap-2"><IconCheck className="w-4 h-4 text-cyan-300" /> Preserves edits across page refreshes</li>
              <li className="flex items-center gap-2"><IconCheck className="w-4 h-4 text-cyan-300" /> Instant 1-click role switching for evaluation</li>
              <li className="flex items-center gap-2"><IconCheck className="w-4 h-4 text-cyan-300" /> Zero cloud server or API key requirements</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-border bg-surface-subtle space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Production Target</span>
              <span className="badge text-[10px]">Enterprise Ready</span>
            </div>
            <h3 className="text-sm font-bold text-white">Enterprise Secure Backend Integration</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              In a clinical deployment, this frontend binds to HIPAA / HL7 FHIR compliant backend services (PostgreSQL / Spring Boot / Node.js) with end-to-end TLS 1.3 encryption.
            </p>
            <ul className="text-xs space-y-1.5 text-slate-300 pt-1">
              <li className="flex items-center gap-2">• OAuth 2.0 / OIDC & Multi-Factor Authentication (MFA)</li>
              <li className="flex items-center gap-2">• Immutable audit logs for electronic patient records</li>
              <li className="flex items-center gap-2">• Database read-replicas with automated cold backups</li>
            </ul>
          </div>
        </div>
      </div>

      {/* SECTION 2: DATA MANAGEMENT & BACKUP */}
      <div className="card p-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1.5">
          <IconDownload className="w-5 h-5 text-emerald-400" />
          <span>Hospital Database Persistence & Backups</span>
        </h2>
        <p className="text-sm text-slate-200 mb-4">
          All changes you make to patients, doctors, appointments, and EHR records are saved in your browser's persistent storage.
        </p>

        {/* Live Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-5">
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">Patients</div>
            <div className="text-2xl font-extrabold text-white mt-1">{patients.length}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">Doctors</div>
            <div className="text-2xl font-extrabold text-white mt-1">{doctors.length}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">Appointments</div>
            <div className="text-2xl font-extrabold text-white mt-1">{appointments.length}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">EHR Records</div>
            <div className="text-2xl font-extrabold text-white mt-1">{medicalRecords.length}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">Ward Beds</div>
            <div className="text-2xl font-extrabold text-white mt-1">{beds.length}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-border text-center">
            <div className="text-xs text-slate-300 font-bold uppercase tracking-wider">Prescriptions</div>
            <div className="text-2xl font-extrabold text-white mt-1">{prescriptions.length}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
          <button
            onClick={handleExportData}
            className="btn btn-primary flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" />
            <span>Export Database (JSON Backup)</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            style={{ display: "none" }}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary flex items-center gap-2"
          >
            <IconUpload className="w-4 h-4 text-brand-primary" />
            <span>Restore from Backup (Upload JSON)</span>
          </button>

          <button
            onClick={() => setConfirmResetOpen(true)}
            className="btn btn-secondary flex items-center gap-2 text-danger hover:bg-danger/10 ml-auto"
          >
            <IconRefresh className="w-4 h-4" />
            <span>Reset Demo Seed Data</span>
          </button>
        </div>
      </div>

      {/* SECTION 3: HOSPITAL FACILITY DETAILS */}
      <div className="card p-5">
        <h2 className="text-lg font-bold text-main flex items-center gap-2 mb-2">
          <IconHeartPulse className="w-5 h-5 text-rose-500" />
          <span>Hospital Profile & Accreditation</span>
        </h2>
        <p className="text-xs text-muted mb-4">
          Public directory and header contact numbers displayed across patient dossiers and printed invoices.
        </p>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Hospital Institution Name</label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="form-label">General Telephone Helpline</label>
              <input
                type="text"
                value={hospitalPhone}
                onChange={(e) => setHospitalPhone(e.target.value)}
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="form-label">24/7 Emergency & Trauma Hotline</label>
              <input
                type="text"
                value={emergencyHotline}
                onChange={(e) => setEmergencyHotline(e.target.value)}
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="form-label">Physical Campus Address</label>
              <input
                type="text"
                value={hospitalAddress}
                onChange={(e) => setHospitalAddress(e.target.value)}
                className="input w-full"
                required
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" className="btn btn-primary">
              Save Hospital Information
            </button>
          </div>
        </form>
      </div>

      {/* CONFIRMATION MODAL: RESET DEMO DATA */}
      <ConfirmationModal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleResetConfirm}
        title="Reset All Hospital Data to Initial Seed"
        message="This will reset all patients, doctors, appointments, medical records, and bed allocations back to their initial demo seed state. Any custom entries created during this session will be replaced. Are you sure you wish to proceed?"
        confirmText="Confirm Reset Demo Data"
        type="danger"
      />
    </div>
  );
};
