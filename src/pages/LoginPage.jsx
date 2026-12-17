import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth, DEMO_USERS } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useHospital } from "../context/HospitalContext";
import {
  IconStethoscope,
  IconShield,
  IconUsers,
  IconUserCheck,
  IconLock,
  IconMail,
  IconEye,
  IconEyeOff,
  IconArrowLeft,
  IconKey,
  IconSun,
  IconMoon,
  IconHeartPulse,
  IconBed,
  IconX
} from "../components/common/Icons";

export const LoginPage = ({ onReturnLanding, onSuccess, defaultTab = "login" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, signup, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useHospital();

  const [tab, setTab] = useState(defaultTab);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  // Login credentials state
  const [loginEmail, setLoginEmail] = useState("admin@medicare.com");
  const [loginPassword, setLoginPassword] = useState("pass123");
  const [selectedRole, setSelectedRole] = useState("admin");

  // Registration state (strictly Patient role for public signups)
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupDob, setSignupDob] = useState("1998-05-20");
  const [signupGender, setSignupGender] = useState("Female");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");

  const handleBackToHome = () => {
    if (onReturnLanding) {
      onReturnLanding();
    } else {
      navigate("/");
    }
  };

  const handlePostAuthSuccess = (authenticatedUser) => {
    if (addToast) {
      addToast(`Welcome back, ${authenticatedUser.name}! (${authenticatedUser.role} Portal)`, "success", "Signed In");
    }
    if (onSuccess) {
      onSuccess(authenticatedUser);
    } else {
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!loginEmail || !loginPassword) {
      setError("Please provide both email and password.");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      try {
        const res = login(loginEmail, loginPassword, selectedRole);
        setIsLoading(false);
        if (res && res.success) {
          handlePostAuthSuccess(res.user);
        } else {
          setError(res?.message || "Invalid credentials. Please verify your email or password.");
        }
      } catch (err) {
        setIsLoading(false);
        setError("An unexpected error occurred during sign in.");
      }
    }, 400);
  };

  const handleQuickRoleSelect = (roleKey) => {
    const demo = DEMO_USERS[roleKey];
    if (demo) {
      setSelectedRole(roleKey);
      setLoginEmail(demo.email);
      setLoginPassword("pass123");
      setError("");

      setIsLoading(true);
      setTimeout(() => {
        const res = login(demo.email, "pass123", roleKey);
        setIsLoading(false);
        if (res && res.success) {
          handlePostAuthSuccess(res.user);
        }
      }, 350);
    }
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword.trim()) {
      setError("Please fill out all required registration fields.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    if (signupPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      try {
        const extra = {
          phone: signupPhone || "+1 (555) 000-0000",
          dob: signupDob || "1998-05-20",
          gender: signupGender || "Female",
          role: "Patient"
        };
        const res = signup(signupName, signupEmail, signupPassword, "Patient", extra);
        setIsLoading(false);
        if (res && res.success) {
          if (addToast) {
            addToast(`Patient account created for ${res.user.name}!`, "success", "Welcome to MediCare");
          }
          handlePostAuthSuccess(res.user);
        } else {
          setError(res?.message || "Registration failed. Please try a different email.");
        }
      } catch (err) {
        setIsLoading(false);
        setError("Error creating new patient account.");
      }
    }, 450);
  };

  return (
    <div className="auth-page-container">
      {/* LEFT CLINICAL SHOWCASE PANEL */}
      <div className="auth-showcase-panel">
        <div className="auth-showcase-decorations">
          <div className="auth-glow-circle auth-glow-1" />
          <div className="auth-glow-circle auth-glow-2" />
        </div>

        <div className="auth-showcase-inner">
          {/* Brand header */}
          <div className="brand" onClick={handleBackToHome} style={{ cursor: "pointer", display: "inline-flex" }}>
            <div className="brand-icon">
              <IconStethoscope className="w-6 h-6" />
            </div>
            <span style={{ fontSize: "1.5rem" }}>
              Medi<span style={{ color: "var(--brand-primary)" }}>Care</span>
            </span>
          </div>

          <div style={{ marginTop: "2.5rem" }}>
            <div className="badge badge-info" style={{ marginBottom: "1rem", padding: "0.4rem 0.85rem", fontSize: "0.8rem" }}>
              <span className="auth-status-dot" /> Hospital Operations Portal v3.2
            </div>

            <h1 className="auth-showcase-title">
              Intelligent Healthcare, <br />
              <span className="text-brand-gradient">Connected & Simplified.</span>
            </h1>

            <p className="auth-showcase-subtitle">
              Secure clinical platform coordinating Patients, Doctors, Nurses, and Hospital Administrators in real time.
            </p>
          </div>

          {/* Key Platform Value Props */}
          <div className="auth-features-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon text-sky-500">
                <IconHeartPulse className="w-5 h-5" />
              </div>
              <div>
                <div className="auth-feature-heading">Synchronized Electronic Health Records (EHR)</div>
                <div className="auth-feature-desc">Real-time medical histories, laboratory results, and prescription sync.</div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon text-emerald-500">
                <IconStethoscope className="w-5 h-5" />
              </div>
              <div>
                <div className="auth-feature-heading">Specialist Doctor Rosters & Scheduling</div>
                <div className="auth-feature-desc">Direct patient appointment booking and automated clinical queues.</div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon text-amber-500">
                <IconBed className="w-5 h-5" />
              </div>
              <div>
                <div className="auth-feature-heading">Live ICU & Ward Telemetry</div>
                <div className="auth-feature-desc">Dynamic ward occupancy tracking, admission flows, and bed turnover.</div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon text-indigo-500">
                <IconShield className="w-5 h-5" />
              </div>
              <div>
                <div className="auth-feature-heading">HIPAA & HL7 FHIR Compliant</div>
                <div className="auth-feature-desc">Enterprise 256-bit encryption with multi-tier role authorization.</div>
              </div>
            </div>
          </div>

          {/* Clinical Testimonial Pill */}
          <div className="auth-testimonial-card">
            <p className="auth-testimonial-quote">
              "MediCare has unified our clinical workflows, reducing patient wait times by 40% and ensuring instant emergency room coordination."
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.75rem" }}>
              <img
                src={DEMO_USERS.admin.avatar}
                alt="Chief Medical Administrator"
                className="auth-testimonial-avatar"
              />
              <div>
                <div style={{ fontWeight: "700", fontSize: "0.85rem", color: "var(--text-main)" }}>Dr. Eleanor Vance</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Chief Medical Officer & Administrator</div>
              </div>
            </div>
          </div>

          {/* Footer accreditations */}
          <div className="auth-showcase-footer">
            <span>© {new Date().getFullYear()} MediCare Health System</span>
            <span>•</span>
            <span>ISO 27001 Certified</span>
            <span>•</span>
            <span>HL7 FHIR v4</span>
          </div>
        </div>
      </div>

      {/* RIGHT AUTHENTICATION FORM PANEL */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          {/* Top Bar Controls */}
          <div className="auth-top-controls">
            <button
              onClick={handleBackToHome}
              className="btn btn-secondary btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
            >
              <IconArrowLeft className="w-4 h-4" /> Back to Website
            </button>

            <button
              onClick={toggleTheme}
              className="btn-icon"
              title={`Switch to ${theme === "light" ? "Dark" : "Light"} mode`}
              aria-label="Toggle Theme"
            >
              {theme === "light" ? <IconMoon className="w-5 h-5 text-indigo-500" /> : <IconSun className="w-5 h-5 text-amber-400" />}
            </button>
          </div>

          {/* If already logged in, show notification banner */}
          {isAuthenticated && user && (
            <div className="auth-already-card">
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <img
                  src={user.avatar || DEMO_USERS.admin.avatar}
                  alt={user.name}
                  style={{ width: "42px", height: "42px", borderRadius: "50%", objectFit: "cover", border: "2px solid var(--brand-primary)" }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.875rem", fontWeight: "700" }}>Currently signed in as {user.name}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--brand-primary)", fontWeight: "600" }}>{user.role} Account ({user.email})</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.85rem" }}>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                >
                  Continue to Dashboard →
                </button>
                <button
                  onClick={() => {
                    logout();
                    if (addToast) addToast("You have been signed out.", "info", "Signed Out");
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {/* Form Header */}
          <div style={{ marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "800", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
              {tab === "login" ? "Sign in to MediCare" : "Create Clinical Account"}
            </h2>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>
              {tab === "login"
                ? "Select a demo role for 1-click test sign in, or enter your credentials."
                : "Register a new patient, physician, or administrative profile."}
            </p>
          </div>

          {/* DEMO AUTHENTICATION VS PRODUCTION ARCHITECTURE CALLOUT */}
          <div style={{ padding: "0.75rem 1rem", marginBottom: "1.25rem", borderRadius: "var(--radius-md)", border: "1px solid rgba(2, 132, 199, 0.25)", background: "rgba(2, 132, 199, 0.08)", fontSize: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: "700", color: "var(--brand-primary)", marginBottom: "0.25rem" }}>
              <IconShield className="w-4 h-4" />
              <span>Frontend Authentication Simulation (Demo Mode)</span>
            </div>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.45, margin: 0 }}>
              This environment runs a frontend authentication simulation stored in browser <code>localStorage</code> for testing. In clinical production, this integrates with HIPAA / HL7 FHIR compliant OAuth 2.0 / JWT authentication servers with encrypted tokens and multi-factor authentication.
            </p>
          </div>

          {/* Tab Selector Buttons */}
          <div className="auth-tabs-toggle">
            <button
              type="button"
              onClick={() => { setTab("login"); setError(""); }}
              className={`auth-tab-btn ${tab === "login" ? "active" : ""}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setTab("signup"); setError(""); }}
              className={`auth-tab-btn ${tab === "signup" ? "active" : ""}`}
            >
              Register Account
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="auth-error-banner">
              <span>{error}</span>
              <button onClick={() => setError("")} style={{ color: "inherit", padding: "0 0.25rem" }}>
                <IconX className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: SIGN IN */}
          {tab === "login" && (
            <>
              {/* One-Click Demo Role Cards */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem" }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>
                    ⚡ Instant 1-Click Role Login
                  </label>
                  <span style={{ fontSize: "0.72rem", color: "var(--brand-primary)", fontWeight: "600" }}>
                    Select any role to test
                  </span>
                </div>

                <div className="demo-roles-grid">
                  {/* Admin */}
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSelect("admin")}
                    className={`demo-role-card ${selectedRole === "admin" ? "active" : ""}`}
                  >
                    <div className="demo-role-icon-box bg-sky-500/10 text-sky-500">
                      <IconShield className="w-5 h-5" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="demo-role-name">Administrator</div>
                      <div className="demo-role-desc">Dr. Vance • Full Control</div>
                    </div>
                  </button>

                  {/* Doctor */}
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSelect("doctor")}
                    className={`demo-role-card ${selectedRole === "doctor" ? "active" : ""}`}
                  >
                    <div className="demo-role-icon-box bg-emerald-500/10 text-emerald-500">
                      <IconStethoscope className="w-5 h-5" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="demo-role-name">Doctor</div>
                      <div className="demo-role-desc">Dr. Jenkins • Cardiology</div>
                    </div>
                  </button>

                  {/* Staff */}
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSelect("staff")}
                    className={`demo-role-card ${selectedRole === "staff" ? "active" : ""}`}
                  >
                    <div className="demo-role-icon-box bg-amber-500/10 text-amber-500">
                      <IconUsers className="w-5 h-5" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="demo-role-name">Staff Nurse</div>
                      <div className="demo-role-desc">Nurse Connor • Wards</div>
                    </div>
                  </button>

                  {/* Patient */}
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSelect("patient")}
                    className={`demo-role-card ${selectedRole === "patient" ? "active" : ""}`}
                  >
                    <div className="demo-role-icon-box bg-indigo-500/10 text-indigo-500">
                      <IconUserCheck className="w-5 h-5" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="demo-role-name">Patient</div>
                      <div className="demo-role-desc">M. Vance • Book Care</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="auth-divider">
                <span>or sign in with email credentials</span>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="login-email">Email Address</label>
                  <div className="auth-input-container">
                    <span className="auth-input-icon">
                      <IconMail className="w-5 h-5" />
                    </span>
                    <input
                      id="login-email"
                      type="email"
                      required
                      placeholder="e.g. admin@medicare.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="form-control auth-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label className="form-label" htmlFor="login-password" style={{ marginBottom: 0 }}>Password</label>
                    <button
                      type="button"
                      onClick={() => setForgotModalOpen(true)}
                      className="auth-link-btn"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="auth-input-container">
                    <span className="auth-input-icon">
                      <IconLock className="w-5 h-5" />
                    </span>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter account password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="form-control auth-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="auth-password-toggle"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "1rem 0 1.25rem 0", flexWrap: "wrap", gap: "0.5rem" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", cursor: "pointer", color: "var(--text-secondary)" }}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ width: "16px", height: "16px", accentColor: "var(--brand-primary)", borderRadius: "4px" }}
                    />
                    Remember my session
                  </label>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    Demo password: <code style={{ color: "var(--brand-primary)", fontWeight: "600" }}>pass123</code>
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary auth-submit-btn"
                >
                  {isLoading ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                      <span className="auth-spinner" /> Authenticating...
                    </span>
                  ) : (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                      Sign In to Dashboard <IconLock className="w-4 h-4" />
                    </span>
                  )}
                </button>
              </form>
            </>
          )}

          {/* TAB 2: PATIENT REGISTRATION */}
          {tab === "signup" && (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div style={{ padding: "0.75rem 0.9rem", background: "var(--brand-primary-light)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-main)", marginBottom: "1rem" }}>
                <p style={{ fontSize: "0.78rem", color: "var(--brand-primary-text)", margin: 0, lineHeight: 1.4 }}>
                  <strong>Patient Portal Registration:</strong> Create your health account to book appointments, consult specialists, and access electronic medical records.
                </p>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="e.g. Marcus Vance"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-email">Email Address</label>
                <div className="auth-input-container">
                  <span className="auth-input-icon">
                    <IconMail className="w-5 h-5" />
                  </span>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    placeholder="patient@medicare.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="form-control auth-input"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="signup-phone">Phone Number</label>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="signup-dob">Date of Birth</label>
                  <input
                    id="signup-dob"
                    type="date"
                    required
                    value={signupDob}
                    onChange={(e) => setSignupDob(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="signup-gender">Gender</label>
                <select
                  id="signup-gender"
                  value={signupGender}
                  onChange={(e) => setSignupGender(e.target.value)}
                  className="form-control"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="signup-password">Password</label>
                  <div className="auth-input-container">
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Min 6 characters"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="form-control auth-input"
                      style={{ paddingLeft: "0.75rem" }}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="signup-confirm-password">Confirm Password</label>
                  <div className="auth-input-container">
                    <input
                      id="signup-confirm-password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Repeat password"
                      value={signupConfirmPassword}
                      onChange={(e) => setSignupConfirmPassword(e.target.value)}
                      className="form-control auth-input"
                      style={{ paddingLeft: "0.75rem" }}
                    />
                  </div>
                </div>
              </div>

              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                🔒 For testing Admin, Doctor, or Staff roles, please use the 1-Click Role Login cards on the Sign In tab.
              </p>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary auth-submit-btn"
                style={{ marginTop: "0.75rem" }}
              >
                {isLoading ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                    <span className="auth-spinner" /> Creating Patient Profile...
                  </span>
                ) : (
                  <span>Register Patient Account & Sign In</span>
                )}
              </button>
            </form>
          )}

          {/* Bottom Switch Note */}
          <div className="auth-footer-prompt">
            {tab === "login" ? (
              <p>
                New patient or physician?{" "}
                <button
                  type="button"
                  onClick={() => { setTab("signup"); setError(""); }}
                  className="auth-link-strong"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => { setTab("login"); setError(""); }}
                  className="auth-link-strong"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD ASSISTANCE MODAL */}
      {forgotModalOpen && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setForgotModalOpen(false); }}>
          <div className="modal-box" style={{ maxWidth: "460px" }}>
            <button onClick={() => setForgotModalOpen(false)} className="modal-close-btn" title="Close">
              <IconX className="w-5 h-5" />
            </button>
            <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
              <div className="brand-icon" style={{ margin: "0 auto 0.75rem auto", width: "44px", height: "44px" }}>
                <IconKey className="w-6 h-6" />
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "800" }}>Account Credentials Help</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                Pre-configured clinical demo accounts are available below:
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.25rem" }}>
              <div className="card" style={{ padding: "0.75rem", fontSize: "0.825rem" }}>
                <div style={{ fontWeight: "700", color: "var(--brand-primary)" }}>🛡️ Administrator</div>
                <div style={{ color: "var(--text-secondary)" }}>Email: <code>admin@medicare.com</code> • Pass: <code>pass123</code></div>
              </div>
              <div className="card" style={{ padding: "0.75rem", fontSize: "0.825rem" }}>
                <div style={{ fontWeight: "700", color: "var(--success-color)" }}>🩺 Doctor (Cardiology)</div>
                <div style={{ color: "var(--text-secondary)" }}>Email: <code>doctor@medicare.com</code> • Pass: <code>pass123</code></div>
              </div>
              <div className="card" style={{ padding: "0.75rem", fontSize: "0.825rem" }}>
                <div style={{ fontWeight: "700", color: "var(--warning-color)" }}>👥 Hospital Staff</div>
                <div style={{ color: "var(--text-secondary)" }}>Email: <code>staff@medicare.com</code> • Pass: <code>pass123</code></div>
              </div>
              <div className="card" style={{ padding: "0.75rem", fontSize: "0.825rem" }}>
                <div style={{ fontWeight: "700", color: "#6366f1" }}>👤 Patient</div>
                <div style={{ color: "var(--text-secondary)" }}>Email: <code>patient@medicare.com</code> • Pass: <code>pass123</code></div>
              </div>
            </div>

            <button
              onClick={() => {
                setForgotModalOpen(false);
                setLoginEmail("admin@medicare.com");
                setLoginPassword("pass123");
              }}
              className="btn btn-primary"
              style={{ width: "100%", padding: "0.75rem" }}
            >
              Fill Admin Demo Credentials
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
