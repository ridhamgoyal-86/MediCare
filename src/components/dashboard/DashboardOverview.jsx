import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import {
  IconUsers,
  IconStethoscope,
  IconCalendar,
  IconBed,
  IconActivity,
  IconCheck,
  IconClock,
  IconTrendingUp,
  IconPlus,
  IconBot,
  IconFileText,
  IconHeartPulse
} from "../common/Icons";

export const DashboardOverview = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    patients,
    doctors,
    appointments,
    beds,
    medicalRecords,
    prescriptions
  } = useHospital();

  // Metrics
  const totalPatients = patients.length;
  const admittedPatients = patients.filter((p) => p.status === "Admitted").length;
  const outpatientPatients = patients.filter((p) => p.status === "Outpatient").length;
  const dischargedPatients = patients.filter((p) => p.status === "Discharged").length;

  const totalDoctors = doctors.length;
  const activeDoctors = doctors.filter((d) => d.status === "Active").length;
  const onLeaveDoctors = doctors.filter((d) => d.status === "On Leave").length;

  const scheduledApts = appointments.filter((a) => a.status === "Scheduled" || a.status === "Confirmed").length;
  const completedApts = appointments.filter((a) => a.status === "Completed").length;
  const cancelledApts = appointments.filter((a) => a.status === "Cancelled").length;

  const occupiedBeds = beds.filter((b) => b.status === "Occupied").length;
  const availableBeds = beds.filter((b) => b.status === "Available").length;
  const cleaningBeds = beds.filter((b) => b.status === "Cleaning").length;
  const occupancyRate = beds.length > 0 ? Math.round((occupiedBeds / beds.length) * 100) : 0;

  // Department counts
  const deptCounts = {
    Cardiology: patients.filter((p) => p.department === "Cardiology").length,
    Neurology: patients.filter((p) => p.department === "Neurology").length,
    Orthopedics: patients.filter((p) => p.department === "Orthopedics").length,
    Pediatrics: patients.filter((p) => p.department === "Pediatrics").length,
    "General Medicine": patients.filter((p) => p.department === "General Medicine").length,
    Emergency: patients.filter((p) => p.department === "Emergency").length
  };

  // Recent activity list derived from appointments and medical records
  const recentActivities = [
    ...appointments.slice(0, 4).map((a) => ({
      id: `act-${a.id}`,
      type: "appointment",
      title: `Appointment: ${a.patientName}`,
      desc: `${a.type || "Consultation"} with ${a.doctorName} on ${a.date} at ${a.time}`,
      status: a.status,
      time: a.date,
      icon: <IconCalendar className="w-4 h-4 text-sky-500" />
    })),
    ...medicalRecords.slice(0, 3).map((m) => ({
      id: `act-${m.id}`,
      type: "record",
      title: `Clinical Record: ${m.patientName}`,
      desc: `${m.diagnosis} • Prescribed by ${m.doctorName || "Specialist"}`,
      status: "Recorded",
      time: m.date,
      icon: <IconActivity className="w-4 h-4 text-emerald-500" />
    }))
  ].slice(0, 6);

  // SVG Trend Chart Mock Data Points (7-day appointment trend)
  const chartPoints = [
    { day: "Mon", count: 4, height: 40 },
    { day: "Tue", count: 7, height: 70 },
    { day: "Wed", count: 5, height: 50 },
    { day: "Thu", count: 9, height: 90 },
    { day: "Fri", count: 8, height: 80 },
    { day: "Sat", count: 6, height: 60 },
    { day: "Sun", count: 3, height: 30 }
  ];

  return (
    <div className="space-y-6">
      {/* 1. TOP WELCOME & SUMMARY HEADER */}
      <div
        className="card"
        style={{
          padding: "1.75rem 2rem",
          background: "linear-gradient(135deg, rgba(2, 132, 199, 0.08) 0%, rgba(13, 148, 136, 0.06) 100%)",
          border: "1px solid rgba(2, 132, 199, 0.2)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.25rem"
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
            <span className="badge badge-info" style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem" }}>
              ● Operational Status: Optimal
            </span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              MediCare Memorial Health System
            </span>
          </div>
          <h1 style={{ fontSize: "1.85rem", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em", margin: 0 }}>
            Welcome back, {user?.name || "Clinical Director"}
          </h1>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "0.35rem", margin: "0.35rem 0 0 0" }}>
            Here is your daily clinical census, specialist availability, and patient consultation telemetry.
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            onClick={() => onNavigate && onNavigate("appointments")}
            className="btn btn-primary btn-md"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: "600" }}
          >
            <IconCalendar className="w-4 h-4" /> Schedule Visit
          </button>
          <button
            onClick={() => onNavigate && onNavigate("patients")}
            className="btn btn-secondary btn-md"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: "600" }}
          >
            <IconPlus className="w-4 h-4" /> Register Patient
          </button>
          <button
            onClick={() => onNavigate && onNavigate("ai-assistant")}
            className="btn btn-secondary btn-md"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: "600" }}
          >
            <IconBot className="w-4 h-4 text-sky-500" /> AI Assistant
          </button>
        </div>
      </div>

      {/* 2. STATS SUMMARY CARDS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem" }}>
        {/* Total Patients */}
        <div className="stat-card" onClick={() => onNavigate && onNavigate("patients")} style={{ cursor: "pointer" }} title="View Patient Directory">
          <div>
            <span className="stat-title">Total Patients</span>
            <div className="stat-value" style={{ color: "var(--brand-primary)" }}>{totalPatients}</div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
              <span className="badge badge-info" style={{ fontSize: "0.68rem" }}>{admittedPatients} Admitted</span>
              <span className="badge badge-secondary" style={{ fontSize: "0.68rem" }}>{outpatientPatients} Outpatient</span>
            </div>
          </div>
          <div className="stat-icon" style={{ background: "var(--brand-primary-light)", color: "var(--brand-primary)" }}>
            <IconUsers className="w-6 h-6" />
          </div>
        </div>

        {/* Total Doctors */}
        <div className="stat-card" onClick={() => onNavigate && onNavigate("doctors")} style={{ cursor: "pointer" }} title="View Doctors Roster">
          <div>
            <span className="stat-title">Medical Specialists</span>
            <div className="stat-value" style={{ color: "#0d9488" }}>{totalDoctors}</div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
              <span className="badge badge-success" style={{ fontSize: "0.68rem" }}>{activeDoctors} On Duty</span>
              <span className="badge badge-warning" style={{ fontSize: "0.68rem" }}>{onLeaveDoctors} On Leave</span>
            </div>
          </div>
          <div className="stat-icon" style={{ background: "#ccfbf1", color: "#0d9488" }}>
            <IconStethoscope className="w-6 h-6" />
          </div>
        </div>

        {/* Total Appointments */}
        <div className="stat-card" onClick={() => onNavigate && onNavigate("appointments")} style={{ cursor: "pointer" }} title="View Appointments">
          <div>
            <span className="stat-title">Consultation Queue</span>
            <div className="stat-value" style={{ color: "#6366f1" }}>{appointments.length}</div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
              <span className="badge badge-warning" style={{ fontSize: "0.68rem" }}>{scheduledApts} Awaiting</span>
              <span className="badge badge-success" style={{ fontSize: "0.68rem" }}>{completedApts} Completed</span>
            </div>
          </div>
          <div className="stat-icon" style={{ background: "#e0e7ff", color: "#6366f1" }}>
            <IconCalendar className="w-6 h-6" />
          </div>
        </div>

        {/* Inpatient Bed Occupancy */}
        <div className="stat-card">
          <div>
            <span className="stat-title">Bed Occupancy Rate</span>
            <div className="stat-value" style={{ color: occupancyRate > 75 ? "var(--warning-color)" : "var(--success-color)" }}>
              {occupancyRate}%
            </div>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
              <span className="badge badge-info" style={{ fontSize: "0.68rem" }}>{occupiedBeds} Occupied</span>
              <span className="badge badge-success" style={{ fontSize: "0.68rem" }}>{availableBeds} Available</span>
            </div>
          </div>
          <div className="stat-icon" style={{ background: "var(--success-light)", color: "var(--success-color)" }}>
            <IconBed className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE VISUAL CHARTS & CENSUS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem" }}>
        {/* Chart 1: 7-Day Appointment Trends */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Consultation Volume Trends</h3>
              <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", margin: "0.2rem 0 0 0" }}>
                Weekly appointment bookings across clinical departments
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--success-color)", fontSize: "0.8rem", fontWeight: "700" }}>
              <IconTrendingUp className="w-4 h-4" /> +14.2%
            </div>
          </div>

          {/* SVG Bar Chart Visualization */}
          <div style={{ height: "180px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "0.75rem", padding: "1rem 0.5rem 0 0.5rem", borderBottom: "2px solid var(--border-main)" }}>
            {chartPoints.map((pt) => (
              <div key={pt.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", height: "100%", justifyContent: "flex-end" }}>
                <span style={{ fontSize: "0.7rem", fontWeight: "700", color: "var(--text-muted)" }}>{pt.count}</span>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "36px",
                    height: `${pt.height}%`,
                    background: "linear-gradient(180deg, var(--brand-primary) 0%, rgba(2, 132, 199, 0.4) 100%)",
                    borderRadius: "6px 6px 0 0",
                    transition: "height 0.4s ease"
                  }}
                  title={`${pt.day}: ${pt.count} appointments scheduled`}
                />
                <span style={{ fontSize: "0.75rem", fontWeight: "600", color: "var(--text-secondary)" }}>{pt.day}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.75rem" }}>
            <span>Weekly Average: <strong>6.5 visits/day</strong></span>
            <span>Peak Consultation: <strong>Thursday (9 visits)</strong></span>
          </div>
        </div>

        {/* Chart 2: Department Patient Distribution */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Department Distribution</h3>
              <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", margin: "0.2rem 0 0 0" }}>
                Active patients allocated by clinical specialty
              </p>
            </div>
            <span className="badge badge-info">{totalPatients} Enrolled</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {Object.entries(deptCounts).map(([dept, count]) => {
              const pct = totalPatients > 0 ? Math.round((count / totalPatients) * 100) : 0;
              return (
                <div key={dept}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "0.25rem" }}>
                    <span style={{ fontWeight: "600", color: "var(--text-main)" }}>{dept}</span>
                    <span style={{ color: "var(--text-muted)" }}>{count} patients ({pct}%)</span>
                  </div>
                  <div style={{ width: "100%", height: "7px", background: "var(--bg-surface-subtle)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background:
                          dept === "Cardiology" ? "var(--brand-primary)" :
                          dept === "Neurology" ? "#8b5cf6" :
                          dept === "Orthopedics" ? "#f59e0b" :
                          dept === "Pediatrics" ? "#06b6d4" :
                          dept === "Emergency" ? "#ef4444" : "#10b981",
                        borderRadius: "var(--radius-full)"
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. RECENT ACTIVITY FEED & WARD TELEMETRY */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem" }}>
        {/* Recent Activity Feed */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Recent Clinical Activity</h3>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Real-time audit log</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {recentActivities.map((act) => (
              <div
                key={act.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.85rem",
                  paddingBottom: "0.85rem",
                  borderBottom: "1px solid var(--border-main)"
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "var(--bg-surface-subtle)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}
                >
                  {act.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <div style={{ fontWeight: "700", fontSize: "0.85rem", color: "var(--text-main)" }}>
                      {act.title}
                    </div>
                    <span
                      className={`badge ${
                        act.status === "Completed" ? "badge-success" :
                        act.status === "Cancelled" ? "badge-danger" :
                        act.status === "Recorded" ? "badge-success" : "badge-info"
                      }`}
                      style={{ fontSize: "0.68rem", padding: "0.15rem 0.45rem" }}
                    >
                      {act.status}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", marginTop: "0.2rem", margin: "0.2rem 0 0 0" }}>
                    {act.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inpatient Ward Bed Telemetry */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", margin: 0 }}>Inpatient Ward Telemetry</h3>
              <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", margin: "0.2rem 0 0 0" }}>
                Active admissions and bed occupancy across hospital wings
              </p>
            </div>
            <span className="badge badge-success">{availableBeds} Open Beds</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {beds.map((b) => (
              <div
                key={b.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.65rem 0.85rem",
                  background: "var(--bg-surface-subtle)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.8rem"
                }}
              >
                <div>
                  <div style={{ fontWeight: "700", color: "var(--text-main)" }}>
                    {b.id} • {b.room}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    {b.ward} {b.patientName ? `• Patient: ${b.patientName}` : ""}
                  </div>
                </div>
                <span
                  className={`badge ${
                    b.status === "Occupied" ? "badge-warning" :
                    b.status === "Available" ? "badge-success" : "badge-info"
                  }`}
                  style={{ fontSize: "0.7rem" }}
                >
                  ● {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
