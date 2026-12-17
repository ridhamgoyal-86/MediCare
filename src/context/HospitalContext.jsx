import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getItem, setItem, removeItem, STORAGE_KEYS } from "../services/storage";
import { useAuth } from "./AuthContext";
import { initialPatients } from "../data/patients";
import { initialDoctors } from "../data/doctors";
import { initialAppointments } from "../data/appointments";
import { initialDepartments } from "../data/departments";
import { initialBilling } from "../data/billing";
import { initialPrescriptions } from "../data/prescriptions";
import { initialMedicalRecords } from "../data/medicalRecords";
import { initialNotifications } from "../data/notifications";
import { initialStaff } from "../data/staff";

const HospitalContext = createContext(null);

export const initialBeds = [
  { id: "BED-101", ward: "ICU Unit 1", room: "ICU-A", status: "Occupied", patientName: "Eleanor Vance", patientId: "PAT-1001" },
  { id: "BED-102", ward: "ICU Unit 1", room: "ICU-A", status: "Occupied", patientName: "Marcus Thorne", patientId: "PAT-1002" },
  { id: "BED-103", ward: "ICU Unit 1", room: "ICU-B", status: "Available", patientName: null, patientId: null },
  { id: "BED-201", ward: "General Ward A", room: "GW-101", status: "Available", patientName: null, patientId: null },
  { id: "BED-202", ward: "General Ward A", room: "GW-101", status: "Occupied", patientName: "Sophia Martinez", patientId: "PAT-1003" },
  { id: "BED-203", ward: "General Ward A", room: "GW-102", status: "Cleaning", patientName: null, patientId: null },
  { id: "BED-301", ward: "Pediatric Care", room: "PED-01", status: "Available", patientName: null, patientId: null },
  { id: "BED-302", ward: "Pediatric Care", room: "PED-02", status: "Occupied", patientName: "Aria Montgomery", patientId: "PAT-1005" }
];

export const HospitalProvider = ({ children }) => {
  const { user } = useAuth();
  const [patients, setPatients] = useState(() => getItem(STORAGE_KEYS.PATIENTS, initialPatients));
  const [doctors, setDoctors] = useState(() => {
    const stored = getItem(STORAGE_KEYS.DOCTORS, null);
    if (!stored || !Array.isArray(stored)) return initialDoctors;
    // Seamlessly sync doctor image, avatar, and fallbackUrl with initialDoctors
    return stored.map((doc) => {
      const match = initialDoctors.find((d) => d.id === doc.id);
      if (match) {
        return {
          ...doc,
          image: match.image,
          avatar: match.avatar,
          fallbackUrl: match.fallbackUrl
        };
      }
      return doc;
    });
  });
  const [appointments, setAppointments] = useState(() => getItem(STORAGE_KEYS.APPOINTMENTS, initialAppointments));
  const [departments, setDepartments] = useState(() => getItem(STORAGE_KEYS.DEPARTMENTS, initialDepartments));
  const [billing, setBilling] = useState(() => getItem(STORAGE_KEYS.BILLING, initialBilling));
  const [prescriptions, setPrescriptions] = useState(() => getItem(STORAGE_KEYS.PRESCRIPTIONS, initialPrescriptions));
  const [medicalRecords, setMedicalRecords] = useState(() => getItem(STORAGE_KEYS.MEDICAL_RECORDS, initialMedicalRecords));
  const [notifications, setNotifications] = useState(() => getItem(STORAGE_KEYS.NOTIFICATIONS, initialNotifications));
  const [staff, setStaff] = useState(() => getItem(STORAGE_KEYS.STAFF, initialStaff));
  const [beds, setBeds] = useState(() => getItem("medicare_beds", initialBeds));
  const [toasts, setToasts] = useState([]);

  // Toast Management with Deduplication
  const addToast = useCallback((message, type = "info", title = "") => {
    setToasts((prev) => {
      // Prevent duplicate messages if already present
      if (prev.some((t) => t.message === message && t.type === type)) {
        return prev;
      }
      const id = Date.now() + Math.random();
      return [...prev, { id, message, type, title }];
    });
  }, []);


  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Synchronize state with LocalStorage
  useEffect(() => setItem(STORAGE_KEYS.PATIENTS, patients), [patients]);
  useEffect(() => setItem(STORAGE_KEYS.DOCTORS, doctors), [doctors]);
  useEffect(() => setItem(STORAGE_KEYS.APPOINTMENTS, appointments), [appointments]);
  useEffect(() => setItem(STORAGE_KEYS.DEPARTMENTS, departments), [departments]);
  useEffect(() => setItem(STORAGE_KEYS.BILLING, billing), [billing]);
  useEffect(() => setItem(STORAGE_KEYS.PRESCRIPTIONS, prescriptions), [prescriptions]);
  useEffect(() => setItem(STORAGE_KEYS.MEDICAL_RECORDS, medicalRecords), [medicalRecords]);
  useEffect(() => setItem(STORAGE_KEYS.NOTIFICATIONS, notifications), [notifications]);
  useEffect(() => setItem(STORAGE_KEYS.STAFF, staff), [staff]);
  useEffect(() => setItem("medicare_beds", beds), [beds]);

  // RESET TO DEFAULT DEMO SEED DATA
  const resetToDefaultData = () => {
    setPatients(initialPatients);
    setDoctors(initialDoctors);
    setAppointments(initialAppointments);
    setDepartments(initialDepartments);
    setBilling(initialBilling);
    setPrescriptions(initialPrescriptions);
    setMedicalRecords(initialMedicalRecords);
    setStaff(initialStaff);
    setBeds(initialBeds);

    setItem(STORAGE_KEYS.PATIENTS, initialPatients);
    setItem(STORAGE_KEYS.DOCTORS, initialDoctors);
    setItem(STORAGE_KEYS.APPOINTMENTS, initialAppointments);
    setItem(STORAGE_KEYS.DEPARTMENTS, initialDepartments);
    setItem(STORAGE_KEYS.BILLING, initialBilling);
    setItem(STORAGE_KEYS.PRESCRIPTIONS, initialPrescriptions);
    setItem(STORAGE_KEYS.MEDICAL_RECORDS, initialMedicalRecords);
    setItem(STORAGE_KEYS.STAFF, initialStaff);
    setItem("medicare_beds", initialBeds);

    addToast("All hospital demo data has been reset to initial seed values.", "success", "Data Reset");
  };

  // PATIENT CRUD
  const addPatient = (patientData) => {
    const newPatient = {
      id: `PAT-${Math.floor(1000 + Math.random() * 9000)}`,
      admissionDate: new Date().toISOString().split("T")[0],
      registrationDate: new Date().toISOString().split("T")[0],
      status: "Outpatient",
      roomNumber: "N/A",
      ...patientData
    };
    setPatients((prev) => [newPatient, ...prev]);
    addToast(`Patient ${newPatient.name} enrolled in directory!`, "success", "Patient Registered");
    return newPatient;
  };

  const updatePatient = (id, updatedData) => {
    setPatients((prev) =>
      prev.map((patient) => (patient.id === id ? { ...patient, ...updatedData } : patient))
    );
    addToast("Patient information updated successfully.", "info", "Patient Updated");
  };

  const deletePatient = (id) => {
    const patientToDelete = patients.find((p) => p.id === id);
    // Release any bed occupied by this patient
    setBeds((prev) =>
      prev.map((b) => (b.patientId === id ? { ...b, status: "Available", patientName: null, patientId: null } : b))
    );
    setPatients((prev) => prev.filter((patient) => patient.id !== id));
    addToast(`Patient ${patientToDelete?.name || id} removed from registry.`, "warning", "Patient Removed");
  };

  // DOCTOR CRUD
  const addDoctor = (doctorData) => {
    const newDoctor = {
      id: `DOC-${Math.floor(2000 + Math.random() * 9000)}`,
      status: "Active",
      image: doctorData.image || doctorData.avatar || "/doctors/default-doctor.png",
      avatar: doctorData.avatar || doctorData.image || "/doctors/default-doctor.png",
      availableSlots: doctorData.availableSlots || ["09:00 AM", "11:00 AM", "02:00 PM", "04:00 PM"],
      ...doctorData
    };
    setDoctors((prev) => [newDoctor, ...prev]);
    addToast(`Dr. ${newDoctor.name} added to roster! Available for consultation bookings.`, "success", "Doctor Registered");
    return newDoctor;
  };

  const updateDoctor = (id, updatedData) => {
    addToast(
      "Doctor profiles are strictly view-only. Modifications to physician records are disabled.",
      "warning",
      "Action Disallowed"
    );
    return { success: false, message: "Doctor profiles are view-only." };
  };

  // APPOINTMENT SCHEDULING WITH CONFLICT PREVENTION
  const checkAppointmentConflict = (doctorId, date, time, excludeAppointmentId = null) => {
    return appointments.some((apt) => {
      if (excludeAppointmentId && apt.id === excludeAppointmentId) return false;
      if (apt.status === "Cancelled") return false;
      return apt.doctorId === doctorId && apt.date === date && apt.time === time;
    });
  };

  const addAppointment = (appointmentData) => {
    // Double booking guard
    const hasConflict = checkAppointmentConflict(
      appointmentData.doctorId,
      appointmentData.date,
      appointmentData.time
    );

    if (hasConflict) {
      addToast(`Time slot ${appointmentData.time} on ${appointmentData.date} is already booked for this doctor. Please select another slot.`, "danger", "Slot Unavailable");
      return { success: false, conflict: true, message: "Selected time slot is already booked." };
    }

    const newAppointment = {
      id: `APT-${Math.floor(3000 + Math.random() * 9000)}`,
      status: "Scheduled",
      createdDate: new Date().toISOString().split("T")[0],
      ...appointmentData
    };
    setAppointments((prev) => [newAppointment, ...prev]);
    addToast(`Appointment booked with ${newAppointment.doctorName || 'Doctor'} on ${newAppointment.date} at ${newAppointment.time}!`, "success", "Appointment Scheduled");
    return { success: true, appointment: newAppointment };
  };

  const updateAppointment = (id, updatedData) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, ...updatedData } : apt))
    );
    addToast("Appointment updated.", "info", "Appointment Updated");
  };

  const cancelAppointment = (id, reason = "") => {
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === id
          ? { ...apt, status: "Cancelled", cancellationReason: reason || "Cancelled by user" }
          : apt
      )
    );
    addToast("Appointment marked as cancelled.", "warning", "Appointment Cancelled");
  };

  // Complete appointment and sync consultation notes to patient's Medical History
  const completeAppointment = (id, consultationData = null) => {
    const apt = appointments.find((a) => a.id === id);
    if (!apt) return;

    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Completed" } : a))
    );

    // If clinical notes were entered during consultation, automatically add to Medical History!
    if (consultationData && consultationData.diagnosis) {
      const newRecord = {
        id: `MR-${Math.floor(7000 + Math.random() * 9000)}`,
        patientId: apt.patientId || consultationData.patientId,
        patientName: apt.patientName || consultationData.patientName,
        recordType: "Consultation",
        date: new Date().toISOString().split("T")[0],
        diagnosis: consultationData.diagnosis,
        symptoms: consultationData.symptoms || apt.reason || "Routine Consultation",
        treatment: consultationData.treatment || "Prescription & advice issued",
        clinicalNotes: consultationData.clinicalNotes || "Consultation completed successfully.",
        doctorId: apt.doctorId || consultationData.doctorId,
        doctorName: apt.doctorName || consultationData.doctorName,
        doctorSpecialty: apt.department || consultationData.doctorSpecialty,
        vitals: consultationData.vitals || {
          bp: "120/80 mmHg",
          heartRate: "72 bpm",
          temperature: "98.6 °F",
          spo2: "99%"
        },
        allergiesNoted: consultationData.allergies || "None Reported",
        labResults: consultationData.labResults || "Standard vitals stable.",
        prescriptions: consultationData.prescriptions || [],
        followUpDate: consultationData.followUpDate || "In 2 Weeks",
        authorName: apt.doctorName || consultationData.doctorName,
        authorRole: "Attending Specialist"
      };

      setMedicalRecords((prev) => [newRecord, ...prev]);
      addToast(`Consultation completed and clinical notes synced to ${apt.patientName}'s Medical History.`, "success", "Medical Record Saved");
    } else {
      addToast(`Appointment for ${apt.patientName} marked as Completed.`, "success", "Consultation Finished");
    }
  };

  // MEDICAL RECORDS CRUD
  const addMedicalRecord = (recordData) => {
    const newRecord = {
      id: `MR-${Math.floor(7000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split("T")[0],
      recordType: recordData.recordType || "Consultation",
      ...recordData
    };
    setMedicalRecords((prev) => [newRecord, ...prev]);
    addToast(`Medical record added to ${newRecord.patientName}'s file.`, "success", "EHR Updated");
    return newRecord;
  };

  const updateMedicalRecord = (id, updatedData) => {
    setMedicalRecords((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, ...updatedData } : rec))
    );
    addToast("Medical record updated successfully.", "info", "EHR Updated");
  };

  const deleteMedicalRecord = (id) => {
    setMedicalRecords((prev) => prev.filter((rec) => rec.id !== id));
    addToast("Medical record removed.", "warning", "EHR Removed");
  };

  const importHospitalData = (customData) => {
    if (!customData || typeof customData !== "object") return false;
    if (customData.patients) { setPatients(customData.patients); setItem(STORAGE_KEYS.PATIENTS, customData.patients); }
    if (customData.doctors) { setDoctors(customData.doctors); setItem(STORAGE_KEYS.DOCTORS, customData.doctors); }
    if (customData.appointments) { setAppointments(customData.appointments); setItem(STORAGE_KEYS.APPOINTMENTS, customData.appointments); }
    if (customData.medicalRecords) { setMedicalRecords(customData.medicalRecords); setItem(STORAGE_KEYS.MEDICAL_RECORDS, customData.medicalRecords); }
    if (customData.prescriptions) { setPrescriptions(customData.prescriptions); setItem(STORAGE_KEYS.PRESCRIPTIONS, customData.prescriptions); }
    if (customData.billing) { setBilling(customData.billing); setItem(STORAGE_KEYS.BILLING, customData.billing); }
    if (customData.beds) { setBeds(customData.beds); setItem("medicare_beds", customData.beds); }
    addToast("Hospital database imported successfully from backup file.", "success", "Backup Restored");
    return true;
  };

  // PRESCRIPTION CRUD
  const addPrescription = (prescriptionData) => {
    const newRx = {
      id: `RX-${Math.floor(6000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split("T")[0],
      status: "Active",
      ...prescriptionData
    };
    setPrescriptions((prev) => [newRx, ...prev]);
    addToast(`Prescription ${newRx.id} issued to ${newRx.patientName}.`, "success", "Prescription Saved");
    return newRx;
  };

  // BILLING CRUD
  const addBilling = (billingData) => {
    const consultationFee = Number(billingData.consultationFee) || 0;
    const medicineCost = Number(billingData.medicineCost) || 0;
    const roomCharges = Number(billingData.roomCharges) || 0;
    const labCharges = Number(billingData.labCharges) || 0;
    const subtotal = consultationFee + medicineCost + roomCharges + labCharges;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;

    const newBill = {
      id: `INV-${Math.floor(5000 + Math.random() * 9000)}`,
      consultationFee,
      medicineCost,
      roomCharges,
      labCharges,
      tax,
      total,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
      paymentDate: billingData.status === "Paid" ? new Date().toISOString().split("T")[0] : "N/A",
      paymentMethod: billingData.status === "Paid" ? "Credit Card" : "Unpaid",
      ...billingData
    };

    setBilling((prev) => [newBill, ...prev]);
    addToast(`Invoice ${newBill.id} generated ($${newBill.total}).`, "success", "Invoice Generated");
    return newBill;
  };

  const updateBillingStatus = (id, newStatus) => {
    setBilling((prev) =>
      prev.map((bill) => {
        if (bill.id === id) {
          return {
            ...bill,
            status: newStatus,
            paymentDate: newStatus === "Paid" ? new Date().toISOString().split("T")[0] : bill.paymentDate,
            paymentMethod: newStatus === "Paid" ? "Online Transfer" : bill.paymentMethod
          };
        }
        return bill;
      })
    );
    addToast(`Invoice ${id} marked as ${newStatus}.`, "info", "Payment Status");
  };

  // WARD & BEDS MANAGEMENT
  const updateBedStatus = (bedId, status, patientName = null, patientId = null) => {
    setBeds((prev) =>
      prev.map((b) => (b.id === bedId ? { ...b, status, patientName, patientId } : b))
    );
    addToast(`Bed ${bedId} updated to ${status}.`, "info", "Bed Status Updated");
  };

  const assignBed = (bedId, patientId, patientName) => {
    const targetBed = beds.find((b) => b.id === bedId);
    if (!targetBed) return { success: false, message: "Bed not found" };
    if (targetBed.status !== "Available") {
      addToast(`Bed ${bedId} is currently ${targetBed.status} and cannot be assigned.`, "danger", "Bed Unavailable");
      return { success: false, message: `Bed is ${targetBed.status}` };
    }

    setBeds((prev) =>
      prev.map((b) => (b.id === bedId ? { ...b, status: "Occupied", patientId, patientName } : b))
    );

    // Update patient status to Admitted with room
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, status: "Admitted", roomNumber: `${targetBed.room} (${targetBed.id})`, admissionDate: new Date().toISOString().split("T")[0] }
          : p
      )
    );

    addToast(`Patient ${patientName} assigned to ${targetBed.room} (${bedId}).`, "success", "Bed Assigned");
    return { success: true };
  };

  const dischargeBed = (bedId) => {
    const targetBed = beds.find((b) => b.id === bedId);
    if (!targetBed) return;

    const patientId = targetBed.patientId;
    const patientName = targetBed.patientName;

    setBeds((prev) =>
      prev.map((b) => (b.id === bedId ? { ...b, status: "Cleaning", patientId: null, patientName: null } : b))
    );

    if (patientId) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId ? { ...p, status: "Discharged", roomNumber: "N/A" } : p
        )
      );
    }

    addToast(`Patient ${patientName || 'admitted'} discharged. Bed ${bedId} moved to Cleaning protocol.`, "info", "Patient Discharged");
  };

  // STAFF CRUD
  const addStaff = (staffData) => {
    const newStaff = {
      id: `STF-${Math.floor(9000 + Math.random() * 9000)}`,
      status: "Active",
      ...staffData
    };
    setStaff((prev) => [newStaff, ...prev]);
    addToast(`Staff member ${newStaff.name} added.`, "success", "Staff Onboarded");
    return newStaff;
  };

  const deleteStaff = (id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    addToast("Staff record removed.", "warning");
  };

  return (
    <HospitalContext.Provider
      value={{
        patients,
        doctors,
        appointments,
        departments,
        billing,
        prescriptions,
        medicalRecords,
        notifications,
        staff,
        beds,
        toasts,
        addToast,
        removeToast,
        resetToDefaultData,
        addPatient,
        updatePatient,
        deletePatient,
        addDoctor,
        updateDoctor,
        checkAppointmentConflict,
        addAppointment,
        updateAppointment,
        completeAppointment,
        cancelAppointment,
        addMedicalRecord,
        updateMedicalRecord,
        deleteMedicalRecord,
        importHospitalData,
        addPrescription,
        addBilling,
        updateBillingStatus,
        updateBedStatus,
        assignBed,
        dischargeBed,
        addStaff,
        deleteStaff
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error("useHospital must be used within a HospitalProvider");
  }
  return context;
};
