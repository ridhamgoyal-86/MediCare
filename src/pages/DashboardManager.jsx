import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useHospital } from "../context/HospitalContext";

// Views
import { DashboardOverview } from "../components/dashboard/DashboardOverview";
import { DoctorManagementView } from "../components/doctors/DoctorManagementView";
import { PatientManagementView } from "../components/patients/PatientManagementView";
import { AppointmentManagementView } from "../components/appointments/AppointmentManagementView";
import { MedicalHistoryView } from "../components/medical/MedicalHistoryView";
import { AIAssistantView } from "../components/ai/AIAssistantView";
import { SettingsView } from "../components/settings/SettingsView";

// Legacy Role Views (accessible via role portal switcher)
import { DoctorDashboard } from "./DoctorDashboard";
import { StaffDashboard } from "./StaffDashboard";
import { PatientDashboard } from "./PatientDashboard";

// Modals & Widgets
import { ProfileModal } from "../components/common/ProfileModal";
import { AIAssistantWidget } from "../components/ai/AIAssistantWidget";
import {
  IconStethoscope,
  IconSun,
  IconMoon,
  IconLogOut,
  IconShield,
  IconUsers,
  IconUserCheck,
  IconCalendar,
  IconFileText,
  IconBot,
  IconSettings,
  IconActivity,
  IconMenu,
  IconBed,
  IconChevronLeft,
  IconChevronRight,
  IconLock
} from "../components/common/Icons";

const PORTAL_META = {
  Admin: {
    key: "admin",
    name: "Admin Dashboard",
    tag: "Hospital Administration",
    icon: IconShield,
    colorClass: "text-sky-400"
  },
  Doctor: {
    key: "doctor",
    name: "Doctor Portal",
    tag: "Clinical Practice",
    icon: IconStethoscope,
    colorClass: "text-emerald-400"
  },
  Staff: {
    key: "staff",
    name: "Staff / Nurse Portal",
    tag: "Inpatient Ward Care",
    icon: IconBed,
    colorClass: "text-amber-400"
  },
  Patient: {
    key: "patient",
    name: "Patient Portal",
    tag: "Personal Health Care",
    icon: IconUserCheck,
    colorClass: "text-cyan-400"
  }
};

const SECTION_TITLES = {
  dashboard: "Overview",
  doctors: "Doctors Directory",
  patients: "Patient Records",
  appointments: "Appointments",
  "medical-history": "Medical History",
  "ai-assistant": "AI Health Assistant",
  settings: "Settings"
};

export const DashboardManager = ({ onReturnLanding, initialSection = "dashboard" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, switchRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { doctors, patients, appointments, addToast } = useHospital();

  // Determine active section from URL path or prop
  const getSectionFromPath = (path) => {
    if (path.includes("/doctors")) return "doctors";
    if (path.includes("/patients")) return "patients";
    if (path.includes("/appointments")) return "appointments";
    if (path.includes("/medical-history")) return "medical-history";
    if (path.includes("/ai-assistant")) return "ai-assistant";
    if (path.includes("/settings")) return "settings";
    return initialSection;
  };

  const [activeSection, setActiveSection] = useState(() => getSectionFromPath(location.pathname));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("medicare_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Cross-view state pass-throughs
  const [medicalHistoryPatientId, setMedicalHistoryPatientId] = useState(null);
  const [appointmentPatient, setAppointmentPatient] = useState(null);
  const [appointmentDoctor, setAppointmentDoctor] = useState(null);
  const [openAppointmentSchedule, setOpenAppointmentSchedule] = useState(false);

  // Sync state if URL changes
  useEffect(() => {
    const sec = getSectionFromPath(location.pathname);
    setActiveSection(sec);
  }, [location.pathname]);

  const role = user?.role || "Admin";
  const isAuthenticAdmin = (user?.authenticatedRole || user?.role) === "Admin";
  const currentPortal = PORTAL_META[role] || PORTAL_META.Admin;

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("medicare_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  const handleReturn = () => {
    if (onReturnLanding) {
      onReturnLanding();
    } else {
      navigate("/");
    }
  };

  const handleLogout = () => {
    logout();
    if (addToast) {
      addToast("You have been signed out successfully.", "info", "Signed Out");
    }
    navigate("/login");
  };

  const handleSelectRole = (targetRoleKey) => {
    const res = switchRole(targetRoleKey);
    if (res && res.success) {
      setActiveSection("dashboard");
      setMobileSidebarOpen(false);
      navigate("/dashboard");
      if (addToast) {
        const portalNames = {
          admin: "System Admin Dashboard",
          doctor: "Doctor Portal",
          staff: "Staff / Nurse Portal",
          patient: "Patient Portal"
        };
        addToast(
          `Switched to ${portalNames[targetRoleKey] || targetRoleKey} view.`,
          "info",
          "Role Switched"
        );
      }
    } else {
      if (addToast) {
        addToast(
          res?.error || "Access Denied: Administrator privileges required to access other roles.",
          "danger",
          "Security: Unauthorized Action"
        );
      }
    }
  };

  const handleNavClick = (sectionKey, path) => {
    setActiveSection(sectionKey);
    setMobileSidebarOpen(false);
    navigate(path);
  };

  // 1. MAIN MENU items
  const mainMenuItems = [
    {
      key: "dashboard",
      label: "Dashboard",
      path: "/dashboard",
      icon: <IconActivity className="w-5 h-5" />,
      badge: null
    },
    {
      key: "doctors",
      label: "Doctors",
      path: "/doctors",
      icon: <IconStethoscope className="w-5 h-5" />,
      badge: doctors.length
    },
    {
      key: "patients",
      label: "Patients",
      path: "/patients",
      icon: <IconUsers className="w-5 h-5" />,
      badge: patients.length
    },
    {
      key: "appointments",
      label: "Appointments",
      path: "/appointments",
      icon: <IconCalendar className="w-5 h-5" />,
      badge: appointments.length
    },
    {
      key: "medical-history",
      label: "Medical History",
      path: "/medical-history",
      icon: <IconFileText className="w-5 h-5" />,
      badge: null
    },
    {
      key: "ai-assistant",
      label: "AI Health Assistant",
      path: "/ai-assistant",
      icon: <IconBot className="w-5 h-5 text-sky-400" />,
      badge: "AI"
    }
  ];

  // 2. ROLE PORTALS items
  const rolePortals = [
    {
      key: "admin",
      targetRole: "Admin",
      label: "System Admin",
      icon: <IconShield className="w-5 h-5 text-sky-400" />
    },
    {
      key: "doctor",
      targetRole: "Doctor",
      label: "Doctor Portal",
      icon: <IconStethoscope className="w-5 h-5 text-emerald-400" />
    },
    {
      key: "staff",
      targetRole: "Staff",
      label: "Staff / Nurse Portal",
      icon: <IconBed className="w-5 h-5 text-amber-400" />
    },
    {
      key: "patient",
      targetRole: "Patient",
      label: "Patient Portal",
      icon: <IconUserCheck className="w-5 h-5 text-cyan-400" />
    }
  ];

  // 3. GENERAL items
  const generalItems = [
    {
      key: "settings",
      label: "Settings",
      path: "/settings",
      icon: <IconSettings className="w-5 h-5" />,
      badge: null
    }
  ];

  return (
    <div className="app-shell">
      {/* SITE HEADER BAR - MINIMAL & CLEAN: NO ROLE-SWITCHING TABS */}
      <header className="site-header">
        <div className="container header-container" style={{ maxWidth: "100%", padding: "0 1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
            {/* Sidebar Toggle: Drawer on Mobile / Collapse on Desktop */}
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth <= 900) {
                  setMobileSidebarOpen((prev) => !prev);
                } else {
                  toggleSidebarCollapse();
                }
              }}
              className="btn-icon"
              title={
                mobileSidebarOpen || isSidebarCollapsed
                  ? "Expand Navigation Menu"
                  : "Collapse Navigation Menu"
              }
              aria-label="Toggle Navigation Menu"
            >
              <IconMenu className="w-5 h-5" />
            </button>

            {/* Brand Logo */}
            <div
              className="brand"
              onClick={handleReturn}
              title="Return to Public Homepage"
              style={{ cursor: "pointer" }}
            >
              <div className="brand-icon">
                <IconStethoscope className="w-5 h-5" />
              </div>
              <span>
                Medi<span style={{ color: "var(--brand-primary)" }}>Care</span>
              </span>
            </div>

            {/* Header Subtle Divider */}
            <div className="header-divider hidden md:block" />

            {/* CURRENT PORTAL NAME DISPLAY (Strictly NO role-switching buttons) */}
            <div className="header-portal-indicator hidden sm:flex">
              <div className="header-portal-badge" title={`Active Portal: ${currentPortal.name}`}>
                {React.createElement(currentPortal.icon, {
                  className: `w-4 h-4 ${currentPortal.colorClass}`
                })}
                <span className="header-portal-name">{currentPortal.name}</span>
              </div>
              {activeSection !== "dashboard" && (
                <div className="header-portal-crumb">
                  <span className="header-crumb-sep">/</span>
                  <span className="header-crumb-name">{SECTION_TITLES[activeSection] || activeSection}</span>
                </div>
              )}
            </div>
          </div>

          {/* USER CONTROLS ONLY */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {/* Quick Public Site Link */}
            <button
              type="button"
              onClick={handleReturn}
              className="btn btn-secondary btn-sm hidden sm:inline-flex"
              title="Return to public landing page"
            >
              ← Public Site
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-icon"
              title={`Switch to ${theme === "light" ? "Dark" : "Light"} mode`}
              aria-label="Toggle Theme"
            >
              {theme === "light" ? (
                <IconMoon className="w-5 h-5 text-indigo-500" />
              ) : (
                <IconSun className="w-5 h-5 text-amber-400" />
              )}
            </button>

            {/* Profile Pill */}
            <div
              onClick={() => setShowProfileModal(true)}
              className="header-profile-pill"
              title="Click to view profile"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setShowProfileModal(true);
                }
              }}
            >
              <img
                src={
                  user?.avatar ||
                  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200"
                }
                alt={user?.name || "User"}
                className="header-profile-avatar"
              />
              <div className="header-profile-info hidden md:block">
                <div className="header-profile-name">{user?.name}</div>
                <div className="header-profile-role">{currentPortal.name}</div>
              </div>
            </div>

            {/* Sign Out */}
            <button
              type="button"
              onClick={handleLogout}
              className="btn-icon"
              style={{ color: "var(--danger-color)" }}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <IconLogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* UNIFIED SIDEBAR + MAIN CONTENT LAYOUT */}
      <div className="hms-dashboard-wrapper">
        {/* Mobile Backdrop Overlay */}
        {mobileSidebarOpen && (
          <div
            className="hms-sidebar-backdrop md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
            title="Close navigation"
          />
        )}

        {/* SINGLE UNIFIED LEFT SIDEBAR NAVIGATION */}
        <aside
          className={`hms-sidebar ${isSidebarCollapsed ? "collapsed" : ""} ${
            mobileSidebarOpen ? "mobile-open" : ""
          }`}
          aria-label="Main Navigation Sidebar"
        >
          <div className="hms-sidebar-content">
            {/* SECTION 1: MAIN MENU */}
            <div className="hms-sidebar-section-title" title="MAIN MENU">
              <span>MAIN MENU</span>
            </div>

            <div className="hms-nav-group">
              {mainMenuItems.map((item) => {
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.key, item.path)}
                    className={`hms-nav-item ${isActive ? "active" : ""}`}
                    title={item.label}
                  >
                    <div className="hms-nav-item-left">
                      <span className="hms-nav-icon">{item.icon}</span>
                      <span className="hms-nav-label">{item.label}</span>
                    </div>
                    {item.badge !== null && (
                      <span
                        className={`hms-nav-badge ${
                          typeof item.badge === "number"
                            ? isActive
                              ? "badge-active"
                              : "badge-default"
                            : "badge-pill"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* SECTION 2: ROLE PORTALS */}
            <div className="hms-sidebar-section-title" title="ROLE PORTALS">
              <span>ROLE PORTALS</span>
            </div>

            <div className="hms-nav-group">
              {rolePortals.map((portal) => {
                const isCurrentRole = role === portal.targetRole;
                const isRestricted =
                  !isAuthenticAdmin &&
                  portal.targetRole.toLowerCase() !== (user?.authenticatedRole || user?.role)?.toLowerCase();

                return (
                  <button
                    key={portal.key}
                    type="button"
                    onClick={() => handleSelectRole(portal.key)}
                    className={`hms-nav-item role-nav-item ${isCurrentRole ? "active-role" : ""} ${
                      isRestricted ? "role-restricted" : ""
                    }`}
                    title={`${portal.label} ${
                      isCurrentRole
                        ? "(Currently Active)"
                        : isRestricted
                        ? "(Access Restricted to Administrator)"
                        : "(Click to open portal dashboard)"
                    }`}
                  >
                    <div className="hms-nav-item-left">
                      <span className="hms-nav-icon">{portal.icon}</span>
                      <span className="hms-nav-label">{portal.label}</span>
                    </div>
                    {isCurrentRole ? (
                      <span className="role-active-indicator">Active</span>
                    ) : isRestricted ? (
                      <span className="role-lock-indicator" title="Restricted">
                        <IconLock className="w-3.5 h-3.5" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* SECTION 3: GENERAL */}
            <div className="hms-sidebar-section-title" title="GENERAL">
              <span>GENERAL</span>
            </div>

            <div className="hms-nav-group">
              {generalItems.map((item) => {
                const isActive = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.key, item.path)}
                    className={`hms-nav-item ${isActive ? "active" : ""}`}
                    title={item.label}
                  >
                    <div className="hms-nav-item-left">
                      <span className="hms-nav-icon">{item.icon}</span>
                      <span className="hms-nav-label">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SIDEBAR FOOTER */}
          <div className="hms-sidebar-footer">
            <div
              className="hms-sidebar-user-preview"
              onClick={() => setShowProfileModal(true)}
              title="Click to view profile"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setShowProfileModal(true);
                }
              }}
            >
              <img
                src={
                  user?.avatar ||
                  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200"
                }
                alt={user?.name || "User"}
                className="hms-sidebar-avatar"
              />
              <div className="hms-sidebar-user-meta">
                <div className="hms-sidebar-username">{user?.name}</div>
                <div className="hms-sidebar-userrole">{currentPortal.name}</div>
              </div>
            </div>

            {/* Desktop Collapse / Expand Toggle Button in Sidebar Footer */}
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              className="sidebar-collapse-toggle-btn hidden md:flex"
              title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? (
                <IconChevronRight className="w-4 h-4" />
              ) : (
                <IconChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </aside>

        {/* MAIN VIEW CONTENT CONTAINER */}
        <main className="hms-main-content">
          {/* If the user switched explicitly to a specific role portal that is NOT admin, show that portal or the active section */}
          {role === "Doctor" && activeSection === "dashboard" ? (
            <DoctorDashboard />
          ) : role === "Staff" && activeSection === "dashboard" ? (
            <StaffDashboard />
          ) : role === "Patient" && activeSection === "dashboard" ? (
            <PatientDashboard />
          ) : (
            <>
              {activeSection === "dashboard" && (
                <DashboardOverview
                  onNavigate={(sec) => {
                    setActiveSection(sec);
                    navigate(`/${sec}`);
                  }}
                />
              )}

              {activeSection === "doctors" && <DoctorManagementView />}

              {activeSection === "patients" && (
                <PatientManagementView
                  onNavigateToMedicalHistory={(pid) => {
                    setMedicalHistoryPatientId(pid);
                    setActiveSection("medical-history");
                    navigate("/medical-history");
                  }}
                  onScheduleAppointmentForPatient={(pat) => {
                    setAppointmentPatient(pat);
                    setActiveSection("appointments");
                    navigate("/appointments");
                  }}
                />
              )}

              {activeSection === "appointments" && (
                <AppointmentManagementView
                  preselectedPatient={appointmentPatient}
                  preselectedDoctor={appointmentDoctor}
                  initialOpenSchedule={openAppointmentSchedule}
                />
              )}

              {activeSection === "medical-history" && (
                <MedicalHistoryView initialPatientId={medicalHistoryPatientId} />
              )}

              {activeSection === "ai-assistant" && (
                <AIAssistantView
                  onNavigateToAppointments={(doc = null) => {
                    setAppointmentDoctor(doc);
                    setOpenAppointmentSchedule(Boolean(doc));
                    setActiveSection("appointments");
                    navigate("/appointments");
                  }}
                />
              )}

              {activeSection === "settings" && <SettingsView />}
            </>
          )}
        </main>
      </div>

      {/* FLOATING AI ASSISTANT WIDGET (Available everywhere except AI Assistant full page) */}
      {activeSection !== "ai-assistant" && <AIAssistantWidget isEmbedded={false} />}

      {/* USER PROFILE MODAL */}
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      <footer style={{ padding: "0.85rem 1.5rem", textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)", background: "var(--bg-surface)", borderTop: "1px solid var(--border-main)" }}>
        MediCare Hospital Management System • Portal: <strong style={{ color: "var(--brand-primary)" }}>{currentPortal.name}</strong> • Active View: <strong>{SECTION_TITLES[activeSection] || activeSection}</strong> • Signed in as {user?.name}
      </footer>
    </div>
  );
};