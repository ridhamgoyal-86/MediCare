import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { HospitalProvider } from "./context/HospitalContext";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { DashboardManager } from "./pages/DashboardManager";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { LegalModal } from "./components/common/LegalModal";
import { ToastContainer } from "./components/common/ToastContainer";

function AppRoutes() {
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalType, setLegalType] = useState("terms");

  const handleOpenLegal = (type = "terms") => {
    setLegalType(type);
    setLegalModalOpen(true);
  };

  return (
    <>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/" element={<LandingPage onOpenLegal={handleOpenLegal} />} />

        {/* Dedicated Authentication Pages */}
        <Route path="/login" element={<LoginPage defaultTab="login" />} />
        <Route path="/register" element={<LoginPage defaultTab="signup" />} />

        {/* Protected Dashboard & Dedicated Management Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="doctors" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="patients" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="appointments" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medical-history"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="medical-history" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-assistant"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="ai-assistant" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <DashboardManager initialSection="settings" />
            </ProtectedRoute>
          }
        />

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Legal Policies Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        type={legalType}
      />

      {/* Global Toast Notifications */}
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HospitalProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </HospitalProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
