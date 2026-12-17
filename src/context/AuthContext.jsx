import React, { createContext, useContext, useState, useEffect } from "react";
import { getItem, setItem, removeItem, STORAGE_KEYS } from "../services/storage";
import { initialDoctors } from "../data/doctors";

const AuthContext = createContext(null);

export const DEMO_USERS = {
  admin: {
    id: "USR-ADM-01",
    name: "Dr. Eleanor Vance",
    email: "admin@medicare.com",
    role: "Admin",
    isDemo: true,
    title: "Chief Medical Administrator",
    phone: "+1 (555) 019-2831",
    department: "Administration",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=250",
    bio: "Chief Hospital Administrator overseeing 12 departments, clinical compliance, medical staff rosters, and patient safety protocols."
  },
  doctor: {
    id: "DOC-2001",
    name: "Dr. Sarah Jenkins",
    email: "doctor@medicare.com",
    role: "Doctor",
    isDemo: true,
    specialty: "Interventional Cardiology",
    department: "Cardiology",
    qualification: "MBBS, MD (Cardiology), FACC",
    phone: "+1 (555) 111-2222",
    image: "/doctors/sarah-jenkins.jpg",
    avatar: "/doctors/sarah-jenkins.jpg",
    bio: "Senior Interventional Cardiologist specializing in coronary angioplasty, heart failure management, and comprehensive cardiac rehabilitation."
  },
  staff: {
    id: "STF-9001",
    name: "Nurse Sarah Connor",
    email: "staff@medicare.com",
    role: "Staff",
    isDemo: true,
    title: "Head Registered Nurse (RN)",
    department: "Emergency & Inpatient Care",
    phone: "+1 (555) 777-1001",
    avatar: "https://images.unsplash.com/photo-1594824813566-88855ce7890b?auto=format&fit=crop&q=80&w=250",
    bio: "Head Charge Nurse supervising emergency triage, inpatient ward bed allocations, and continuous patient vital monitoring."
  },
  patient: {
    id: "PAT-1001",
    name: "Marcus Vance",
    email: "patient@medicare.com",
    role: "Patient",
    isDemo: true,
    gender: "Male",
    age: 38,
    dob: "1988-04-12",
    phone: "+1 (555) 234-5678",
    bloodGroup: "O+",
    emergencyContact: "Eleanor Vance (Spouse) - +1 (555) 998-1122",
    address: "742 Evergreen Terrace, Springfield",
    allergies: "Penicillin",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    bio: "Registered MediCare outpatient maintaining active preventive health consultations and biometric screening."
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getItem(STORAGE_KEYS.AUTH, DEMO_USERS.admin));

  const login = (email, password, roleChoice) => {
    const existingUsers = getItem("medicare_registered_users", []);
    const matched = existingUsers.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());

    if (matched) {
      setUser(matched);
      setItem(STORAGE_KEYS.AUTH, matched);
      return { success: true, user: matched };
    }

    // Check if email matches any doctor in hospital records
    const storedDoctors = getItem(STORAGE_KEYS.DOCTORS, initialDoctors);
    const matchedDoc = storedDoctors.find(
      (d) => d.email?.toLowerCase() === (email || "").toLowerCase()
    );
    if (matchedDoc) {
      const docUser = {
        id: matchedDoc.id,
        name: matchedDoc.name,
        email: matchedDoc.email,
        role: "Doctor",
        authenticatedRole: "Doctor",
        isDemo: true,
        specialty: matchedDoc.specialization,
        department: matchedDoc.department,
        qualification: matchedDoc.qualification,
        phone: matchedDoc.phone,
        avatar: matchedDoc.avatar,
        bio: matchedDoc.bio
      };
      setUser(docUser);
      setItem(STORAGE_KEYS.AUTH, docUser);
      return { success: true, user: docUser };
    }

    // Check if email matches one of the demo users, or use roleChoice
    const matchedDemoKey = Object.keys(DEMO_USERS).find(
      (k) => DEMO_USERS[k].email.toLowerCase() === (email || "").toLowerCase()
    );
    const key = matchedDemoKey || (roleChoice || "admin").toLowerCase();
    const demoUser = DEMO_USERS[key] || DEMO_USERS.admin;
    const userData = {
      ...demoUser,
      email: email || demoUser.email,
      authenticatedRole: demoUser.role
    };

    setUser(userData);
    setItem(STORAGE_KEYS.AUTH, userData);
    return { success: true, user: userData };
  };

  const signup = (name, email, password, role = "Patient", extraData = {}) => {
    // Strictly enforce that public registration is for Patients only
    const enforcedRole = "Patient";

    const newUser = {
      id: `PAT-${Math.floor(10000 + Math.random() * 90000)}`,
      name,
      email,
      role: enforcedRole,
      authenticatedRole: enforcedRole,
      isDemo: false,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0284c7&color=fff`,
      registrationDate: new Date().toISOString().split("T")[0],
      ...extraData
    };

    const existingUsers = getItem("medicare_registered_users", []);
    const updated = [newUser, ...existingUsers];
    setItem("medicare_registered_users", updated);

    setUser(newUser);
    setItem(STORAGE_KEYS.AUTH, newUser);
    return { success: true, user: newUser };
  };

  const updateProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      setItem(STORAGE_KEYS.AUTH, updated);

      // If this was a registered user, update list
      const existingUsers = getItem("medicare_registered_users", []);
      const idx = existingUsers.findIndex((u) => u.id === updated.id || u.email === updated.email);
      if (idx !== -1) {
        existingUsers[idx] = updated;
        setItem("medicare_registered_users", existingUsers);
      }
      return updated;
    });
  };

  const switchRole = (roleKey) => {
    const target = roleKey.toLowerCase();
    const isAuthenticAdmin = (user?.authenticatedRole || user?.role) === "Admin";

    // SECURITY: A user CANNOT obtain Admin permissions merely by clicking the Admin option!
    if (target === "admin" && !isAuthenticAdmin) {
      return {
        success: false,
        error: "Access Denied: Administrator privileges required to access Admin role"
      };
    }

    // Non-admin users are strictly confined to their authenticated portal
    if (!isAuthenticAdmin && target !== (user?.authenticatedRole || user?.role)?.toLowerCase()) {
      return {
        success: false,
        error: `Access Restricted: Your session is authorized for ${user?.authenticatedRole || user?.role} Portal only`
      };
    }

    const targetUser = {
      ...(DEMO_USERS[target] || DEMO_USERS.admin),
      authenticatedRole: user?.authenticatedRole || user?.role
    };

    setUser(targetUser);
    setItem(STORAGE_KEYS.AUTH, targetUser);
    return { success: true, user: targetUser };
  };

  const logout = () => {
    setUser(null);
    removeItem(STORAGE_KEYS.AUTH);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        signup,
        updateProfile,
        switchRole,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
