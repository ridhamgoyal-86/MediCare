import React, { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import { DoctorDetailsModal } from "../common/DoctorDetailsModal";
import { DoctorAvatar } from "../common/DoctorAvatar";
import {
  IconBot,
  IconSearch,
  IconAlertCircle,
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconStethoscope,
  IconHeartPulse,
  IconUsers,
  IconCalendar,
  IconX,
  IconTrash,
  IconDownload,
  IconPhone,
  IconChevronDown,
  IconEye,
  IconRefresh,
  IconBed
} from "../common/Icons";

// The 14 official health problems with routing metadata
export const HEALTH_PROBLEMS = [
  {
    id: "headache",
    icon: "🤕",
    label: "Headache / Migraine",
    symptomName: "headaches or migraine pain",
    suggestedSpecialist: "Neurologist or General Physician",
    department: "Neurology",
    departmentAlt: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "Neurology",
    commonSymptoms: [
      "Sensitivity to light or sound",
      "Throbbing pain on one side",
      "Nausea or dizziness",
      "Neck stiffness",
      "None / Just headache"
    ]
  },
  {
    id: "stomach",
    icon: "🤢",
    label: "Stomach Pain / Digestive Problems",
    symptomName: "stomach pain or digestive discomfort",
    suggestedSpecialist: "Gastroenterologist or General Physician",
    department: "Gastroenterology",
    departmentAlt: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    inHouseNote: "Evaluated by our Internal Medicine specialist for clinical diagnostic evaluation and primary gastrointestinal management.",
    commonSymptoms: [
      "Nausea or vomiting",
      "Acid reflux / Heartburn",
      "Bloating or indigestion",
      "Abdominal cramping",
      "None / Just stomach pain"
    ]
  },
  {
    id: "dental",
    icon: "🦷",
    label: "Toothache / Dental Problems",
    symptomName: "toothache or dental issues",
    suggestedSpecialist: "Dentist",
    department: "Dentistry",
    departmentAlt: "General Medicine",
    hasInHouseSpecialist: false,
    noSpecialistNote: "MediCare Hospital does not currently operate an on-site Dental / Odontology department. We advise visiting a licensed dental clinic. However, our General Medicine physician can assist with acute pain management, swelling, or antibiotic evaluation.",
    fallbackDocDepartment: "General Medicine",
    commonSymptoms: [
      "Sharp or throbbing tooth pain",
      "Swollen or bleeding gums",
      "Sensitivity to hot or cold",
      "Jaw tenderness / Chewing pain",
      "None / Just tooth pain"
    ]
  },
  {
    id: "heart",
    icon: "❤️",
    label: "Heart Problems / Chest Discomfort",
    symptomName: "heart-related concerns or mild chest discomfort",
    suggestedSpecialist: "Cardiologist",
    department: "Cardiology",
    departmentAlt: "Emergency",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "Cardiology",
    commonSymptoms: [
      "Occasional fluttering or rapid heartbeat (Palpitations)",
      "Mild shortness of breath with physical exertion",
      "Fatigue or reduced stamina",
      "Lightheadedness when standing up",
      "None / Just mild discomfort"
    ]
  },
  {
    id: "bone_joint",
    icon: "🦴",
    label: "Bone Pain / Joint Pain",
    symptomName: "bone, joint, or musculoskeletal pain",
    suggestedSpecialist: "Orthopedic Doctor",
    department: "Orthopedics",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "Orthopedics",
    commonSymptoms: [
      "Joint swelling or morning stiffness",
      "Pain aggravated by walking or standing",
      "Clicking or popping sensation in joint",
      "Reduced range of motion",
      "None / Just localized pain"
    ]
  },
  {
    id: "fever_cold",
    icon: "🌡️",
    label: "Fever / Cold / Cough",
    symptomName: "fever, cold, or cough symptoms",
    suggestedSpecialist: "General Physician",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    commonSymptoms: [
      "Dry or productive cough",
      "Sore throat / Pain on swallowing",
      "Runny nose or nasal congestion",
      "Body aches, fatigue, and chills",
      "None / Just fever"
    ]
  },
  {
    id: "breathing",
    icon: "🫁",
    label: "Breathing Problems",
    symptomName: "breathing discomfort or respiratory issues",
    suggestedSpecialist: "General Physician or Pulmonologist",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    commonSymptoms: [
      "Wheezing or mild chest tightness",
      "Shortness of breath on mild exertion",
      "Chronic morning cough or phlegm",
      "Seasonal allergy triggers",
      "None / Just breathing discomfort"
    ]
  },
  {
    id: "skin",
    icon: "🧴",
    label: "Skin Problems / Allergies",
    symptomName: "skin irritation, rash, or allergic reaction",
    suggestedSpecialist: "Dermatologist",
    department: "Dermatology",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "Dermatology",
    commonSymptoms: [
      "Itchy red patches or hives",
      "Dry, flaking, or peeling skin",
      "Acne breakouts, bumps, or cysts",
      "Suspected contact or food allergy",
      "None / Just localized irritation"
    ]
  },
  {
    id: "eye",
    icon: "👁️",
    label: "Eye Problems",
    symptomName: "eye discomfort or vision problems",
    suggestedSpecialist: "Ophthalmologist",
    department: "Ophthalmology",
    departmentAlt: "General Medicine",
    hasInHouseSpecialist: false,
    noSpecialistNote: "MediCare Hospital does not currently maintain an active in-house Ophthalmology or Eye Surgery department. For vision correction, glaucoma tests, or eye trauma, please visit an eye specialist center. Our General Medicine clinic can provide initial evaluation for common eye irritation.",
    fallbackDocDepartment: "General Medicine",
    commonSymptoms: [
      "Eye redness or irritation",
      "Excessive watering or gritty sensation",
      "Mild blurriness or eyestrain from screens",
      "Sensitivity to bright light",
      "None / Just eye discomfort"
    ]
  },
  {
    id: "ent",
    icon: "👂",
    label: "Ear / Nose / Throat Problems",
    symptomName: "ear, nose, or throat symptoms",
    suggestedSpecialist: "ENT Specialist or General Physician",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    inHouseNote: "Initial ENT diagnostic assessments, otoscopic exams, and treatment are provided through our General Medicine department.",
    commonSymptoms: [
      "Earache or ringing sound (Tinnitus)",
      "Persistent sinus pressure or congestion",
      "Sore throat or hoarse voice",
      "Ear fullness or muffled hearing",
      "None / Just localized discomfort"
    ]
  },
  {
    id: "stress_sleep",
    icon: "🧠",
    label: "Stress / Anxiety / Sleep Problems",
    symptomName: "stress, anxiety, or insomnia",
    suggestedSpecialist: "Mental Health Professional or General Physician",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    inHouseNote: "Our General Medicine physician provides medical evaluation for sleep disturbances, stress management, and referrals to psychological counseling.",
    commonSymptoms: [
      "Difficulty falling or staying asleep (Insomnia)",
      "Racing thoughts, restlessness, or worry",
      "Physical tension, tight shoulders, or fatigue",
      "Low energy and daytime drowsiness",
      "None / Just sleep disturbance"
    ]
  },
  {
    id: "child_health",
    icon: "👶",
    label: "Child Health Problems",
    symptomName: "pediatric or child healthcare concerns",
    suggestedSpecialist: "Pediatrician",
    department: "Pediatrics",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "Pediatrics",
    commonSymptoms: [
      "Childhood fever or seasonal viral illness",
      "Loss of appetite or upset tummy",
      "Childhood skin rash or eczema",
      "Growth, milestone, or vaccine inquiry",
      "None / General checkup for child"
    ]
  },
  {
    id: "checkup",
    icon: "🩺",
    label: "General Health Checkup",
    symptomName: "preventive medical checkup or annual screening",
    suggestedSpecialist: "General Physician",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    commonSymptoms: [
      "Comprehensive annual full-body checkup",
      "Blood pressure or diabetes screening",
      "General wellness and lifestyle consultation",
      "Pre-employment health clearance",
      "None / Routine preventive visit"
    ]
  },
  {
    id: "other",
    icon: "✏️",
    label: "Other Problem (Describe Manually)",
    symptomName: "a health concern",
    suggestedSpecialist: "General Physician",
    department: "General Medicine",
    hasInHouseSpecialist: true,
    matchingDocDepartment: "General Medicine",
    commonSymptoms: [
      "General body aches or fatigue",
      "Mild unclassified symptoms",
      "Not sure / Need primary physician advice"
    ]
  }
];

const DURATION_OPTIONS = [
  { label: "Just started today (< 24 hours)", value: "Just started today" },
  { label: "A few days (2–3 days)", value: "A few days (2-3 days)" },
  { label: "Over a week (1–2 weeks)", value: "Over a week" },
  { label: "Chronic / Ongoing (> 1 month)", value: "Chronic / Ongoing" }
];

const SEVERITY_OPTIONS = [
  { label: "Mild (Noticeable but manageable)", value: "Mild", emoji: "🟢" },
  { label: "Moderate (Uncomfortable, interferes with daily tasks)", value: "Moderate", emoji: "🟡" },
  { label: "Severe (Intense pain / Very difficult to tolerate)", value: "Severe", emoji: "🔴" }
];

const COMPACT_PROMPTS = [
  "Hospital clinic hours",
  "Cardiology department info",
  "Fever & cold home care",
  "Emergency trauma center",
  "Check my scheduled visits"
];

export const AIAssistantView = ({ onNavigateToAppointments }) => {
  const { user } = useAuth();
  const { doctors, appointments, patients, addAppointment, addToast } = useHospital();

  // Welcome message as strictly requested
  const WELCOME_TEXT = `Hello! 👋 Welcome to MediCare. I'm MediBot, your virtual healthcare assistant.

How can I help you today?

Please tell me what health problem you're experiencing, and I'll help you find the right doctor.`;

  const [messages, setMessages] = useState([
    {
      id: "welcome-root",
      sender: "ai",
      time: "Just now",
      text: WELCOME_TEXT,
      type: "welcome"
    }
  ]);

  // Conversational state machine: idle | duration | severity | other_symptoms | completed | emergency
  const [conversationStep, setConversationStep] = useState("idle");
  const [currentProblem, setCurrentProblem] = useState(null);
  const [symptomData, setSymptomData] = useState({
    duration: "",
    severity: "",
    otherSymptoms: ""
  });

  const [inputQuery, setInputQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState("");

  // Modals & Booking
  const [selectedDoctorForModal, setSelectedDoctorForModal] = useState(null);
  const [showDirectBookingModal, setShowDirectBookingModal] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    time: "10:00 AM",
    reason: "",
    notes: ""
  });

  const messagesEndRef = useRef(null);
  const dropdownRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter health problems by search text
  const filteredProblems = useMemo(() => {
    if (!dropdownSearch.trim()) return HEALTH_PROBLEMS;
    const q = dropdownSearch.toLowerCase().trim();
    return HEALTH_PROBLEMS.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.suggestedSpecialist.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
    );
  }, [dropdownSearch]);

  // Emergency Symptom Detection
  const checkEmergencyKeywords = (text) => {
    const q = (text || "").toLowerCase().trim();
    return (
      q.includes("severe chest pain") ||
      q.includes("crushing chest") ||
      q.includes("heart attack") ||
      q.includes("cannot breathe") ||
      q.includes("can't breathe") ||
      q.includes("choking") ||
      q.includes("severe breathing") ||
      (q.includes("shortness of breath") && q.includes("severe")) ||
      q.includes("stroke") ||
      q.includes("face drooping") ||
      q.includes("slurred speech") ||
      q.includes("sudden numbness") ||
      q.includes("paralysis") ||
      q.includes("unconscious") ||
      q.includes("fainted") ||
      q.includes("passed out") ||
      q.includes("loss of consciousness") ||
      q.includes("severe bleeding") ||
      q.includes("heavy bleeding") ||
      q.includes("coughing blood") ||
      q.includes("vomiting blood") ||
      q.includes("anaphylaxis") ||
      q.includes("throat closing") ||
      q.includes("seizure") ||
      q.includes("convulsion")
    );
  };

  const triggerEmergencyAlert = (triggerText = "") => {
    setIsTyping(true);
    setTimeout(() => {
      const emergencyDoctor = doctors.find((d) => d.department === "Emergency") || {
        name: "Dr. James Wilson",
        specialization: "Emergency Trauma & Critical Care",
        department: "Emergency",
        phone: "+1 (555) 777-8888"
      };

      const emergencyMsg = {
        id: `ai-emerg-${Date.now()}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "emergency",
        text: `🚨 URGENT EMERGENCY MEDICAL WARNING

Based on the symptoms you've reported ("${triggerText || "critical symptom"}"), this may represent an immediate or life-threatening medical emergency.

Please do NOT wait for an online appointment or attempt to drive yourself to the hospital. Seek urgent emergency medical care immediately.`,
        emergency: {
          phone: "112",
          doctor: emergencyDoctor
        }
      };

      setMessages((prev) => [...prev, emergencyMsg]);
      setConversationStep("emergency");
      setIsTyping(false);
    }, 400);
  };

  // Find best available doctor from existing database
  const getRecommendedDoctor = (problem) => {
    if (!problem) return doctors[0];

    // 1. Try exact department match with Active status
    let matched = doctors.filter(
      (d) => d.department === problem.matchingDocDepartment && d.status === "Active"
    );

    // 2. Try fallback department
    if (matched.length === 0 && problem.fallbackDocDepartment) {
      matched = doctors.filter(
        (d) => d.department === problem.fallbackDocDepartment && d.status === "Active"
      );
    }

    // 3. Try General Medicine if specialist not found
    if (matched.length === 0) {
      matched = doctors.filter(
        (d) => d.department === "General Medicine" && d.status === "Active"
      );
    }

    return matched[0] || doctors[0];
  };

  // Step 1: Patient selects a problem from dropdown or message
  const handleSelectProblem = (problem) => {
    setCurrentProblem(problem);
    setIsDropdownOpen(false);
    setDropdownSearch("");
    setSymptomData({ duration: "", severity: "", otherSymptoms: "" });

    // Add user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `${problem.icon} ${problem.label}`
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = {
        id: `ai-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "question",
        text: `I'm sorry you're experiencing ${problem.symptomName}. I'll help you find the right specialist.

How long have you been experiencing this problem?`,
        options: DURATION_OPTIONS.map((d) => ({
          label: d.label,
          value: d.value
        }))
      };

      setMessages((prev) => [...prev, botResponse]);
      setConversationStep("duration");
      setIsTyping(false);
    }, 450);
  };

  // Step 2: Patient answers duration
  const handleAnswerDuration = (durationValue) => {
    setSymptomData((prev) => ({ ...prev, duration: durationValue }));

    // Append user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `Duration: ${durationValue}`
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = {
        id: `ai-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "question",
        text: `Thank you for sharing that. Next:

Is the pain mild, moderate, or severe?`,
        options: SEVERITY_OPTIONS.map((s) => ({
          label: `${s.emoji} ${s.label}`,
          value: s.value
        }))
      };

      setMessages((prev) => [...prev, botResponse]);
      setConversationStep("severity");
      setIsTyping(false);
    }, 450);
  };

  // Step 3: Patient answers severity
  const handleAnswerSeverity = (severityValue) => {
    setSymptomData((prev) => ({ ...prev, severity: severityValue }));

    // Append user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `Severity: ${severityValue}`
    };
    setMessages((prev) => [...prev, userMsg]);

    // Check emergency triggers: Severe heart or breathing problems
    if (
      severityValue === "Severe" &&
      (currentProblem?.id === "heart" || currentProblem?.id === "breathing")
    ) {
      triggerEmergencyAlert(`${severityValue} ${currentProblem.label}`);
      return;
    }

    setIsTyping(true);

    setTimeout(() => {
      const symptomOptions = (currentProblem?.commonSymptoms || [
        "Nausea / Dizziness",
        "Fatigue / Weakness",
        "Mild Fever",
        "None / Just this symptom"
      ]).map((s) => ({
        label: s,
        value: s
      }));

      const botResponse = {
        id: `ai-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "question",
        text: `Understood. To help route you accurately:

Are you experiencing any other symptoms alongside this?`,
        options: symptomOptions
      };

      setMessages((prev) => [...prev, botResponse]);
      setConversationStep("other_symptoms");
      setIsTyping(false);
    }, 450);
  };

  // Step 4: Patient answers other symptoms -> Generate Doctor Recommendation
  const handleAnswerOtherSymptoms = (otherValue) => {
    const updatedSymptomData = { ...symptomData, otherSymptoms: otherValue };
    setSymptomData(updatedSymptomData);

    // Append user message
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: `Other Symptoms: ${otherValue}`
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const targetProblem = currentProblem || HEALTH_PROBLEMS[1];
      const recommendedDoc = getRecommendedDoctor(targetProblem);

      const botRecommendation = {
        id: `ai-rec-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "recommendation",
        text: `Based on the symptoms you've described (${updatedSymptomData.duration}, ${updatedSymptomData.severity} severity), a ${targetProblem.suggestedSpecialist} may be an appropriate specialist to consult.

*Recommended Department:* ${targetProblem.department}
*Recommended Doctor:* ${recommendedDoc.name}`,
        recommendation: {
          problem: targetProblem,
          doctor: recommendedDoc,
          specialist: targetProblem.suggestedSpecialist,
          department: targetProblem.department,
          hasInHouseSpecialist: targetProblem.hasInHouseSpecialist,
          inHouseNote: targetProblem.inHouseNote,
          noSpecialistNote: targetProblem.noSpecialistNote
        }
      };

      setMessages((prev) => [...prev, botRecommendation]);
      setConversationStep("completed");
      setIsTyping(false);
    }, 550);
  };

  // Freeform user text submission
  const handleSendQuery = (textToSend = null) => {
    const text = (textToSend || inputQuery).trim();
    if (!text) return;

    setInputQuery("");

    // 1. Critical Emergency Check
    if (checkEmergencyKeywords(text)) {
      const userMsg = {
        id: `usr-${Date.now()}`,
        sender: "user",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text
      };
      setMessages((prev) => [...prev, userMsg]);
      triggerEmergencyAlert(text);
      return;
    }

    // 2. If in conversational flow, route input according to step
    if (conversationStep === "duration") {
      handleAnswerDuration(text);
      return;
    }
    if (conversationStep === "severity") {
      handleAnswerSeverity(text);
      return;
    }
    if (conversationStep === "other_symptoms") {
      handleAnswerOtherSymptoms(text);
      return;
    }

    // 3. Check if user typed a known health problem name
    const qLower = text.toLowerCase();
    const matchedProblem = HEALTH_PROBLEMS.find(
      (p) =>
        qLower.includes(p.id) ||
        p.label.toLowerCase().split("/").some((part) => qLower.includes(part.trim())) ||
        p.department.toLowerCase().includes(qLower)
    );

    if (matchedProblem) {
      handleSelectProblem(matchedProblem);
      return;
    }

    // 4. General informational fallback
    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      let replyText = `Thank you for your question regarding "${text}".

As your virtual healthcare assistant, I can direct you to on-duty specialists across our departments. Please select a health concern from the dropdown above so I can guide you through simple follow-up questions and connect you with the appropriate doctor.`;

      if (qLower.includes("hour") || qLower.includes("time") || qLower.includes("timing")) {
        replyText = `**MediCare Hospital Operations & Clinic Hours:**\n\n• **Emergency Department:** Open 24/7 (Ground Floor Trauma Center)\n• **Outpatient Specialty Clinics:** Monday – Saturday (08:00 AM – 06:00 PM)\n• **Clinical Diagnostic Lab & Imaging:** Monday – Saturday (07:00 AM – 08:00 PM)\n• **Hospital Pharmacy:** 24/7 Ground Floor West Wing`;
      } else if (qLower.includes("doctor") || qLower.includes("specialist")) {
        replyText = `MediCare currently has **${doctors.length} active medical specialists** on staff across Cardiology, Neurology, Orthopedics, Pediatrics, Dermatology, and General Medicine.\n\nYou can select a health problem from the dropdown to find which specialist fits your symptoms.`;
      } else if (qLower.includes("appointment") || qLower.includes("visit")) {
        replyText = `You can easily book consultations directly through me or by visiting the **Appointments** section in the left sidebar. Would you like me to recommend a specialist for your symptoms?`;
      }

      const botMsg = {
        id: `ai-gen-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: replyText
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  // Reset conversation to initial welcome
  const handleStartNewConversation = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "ai",
        time: "Just now",
        text: WELCOME_TEXT,
        type: "welcome"
      }
    ]);
    setConversationStep("idle");
    setCurrentProblem(null);
    setSymptomData({ duration: "", severity: "", otherSymptoms: "" });
    setInputQuery("");
    setIsDropdownOpen(false);
  };

  // Export Transcript
  const handleDownloadTranscript = () => {
    const transcriptText = messages
      .map(
        (m) =>
          `[${m.time}] ${m.sender === "ai" ? "MediBot (AI Receptionist)" : user?.name || "Patient"}:\n${m.text}\n`
      )
      .join("\n----------------------------------------\n\n");

    const blob = new Blob([transcriptText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `medicare_medibot_consultation_${new Date().toISOString().split("T")[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Open direct booking modal
  const handleOpenBookingModal = (doctor) => {
    const doc = doctor || getRecommendedDoctor(currentProblem);
    setBookingDoctor(doc);
    setBookingForm({
      date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      time: doc.availableSlots?.[0] || "10:00 AM",
      reason: `Consultation for ${currentProblem?.label || "General Health Concern"}`,
      notes: `Reported symptoms: ${symptomData.duration || "N/A"}, severity: ${symptomData.severity || "N/A"}.`
    });
    setShowDirectBookingModal(true);
  };

  // Submit direct booking
  const handleConfirmDirectBooking = (e) => {
    e.preventDefault();
    if (!bookingDoctor) return;

    const appointmentPayload = {
      patientId: user?.id || "PAT-1001",
      patientName: user?.name || "Patient Marcus Vance",
      doctorId: bookingDoctor.id,
      doctorName: bookingDoctor.name,
      department: bookingDoctor.department,
      date: bookingForm.date,
      time: bookingForm.time,
      type: "Consultation",
      reason: bookingForm.reason,
      notes: bookingForm.notes
    };

    const res = addAppointment(appointmentPayload);
    if (res && res.success) {
      setShowDirectBookingModal(false);

      const confirmMsg = {
        id: `ai-book-conf-${Date.now()}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        type: "booking-confirmed",
        text: `🎉 Appointment Successfully Booked!

• Doctor: **${bookingDoctor.name}** (${bookingDoctor.specialization})
• Date & Time: **${bookingForm.date} at ${bookingForm.time}**
• Appointment ID: \`${res.appointment.id}\`
• Department: **${bookingDoctor.department}**
• Status: **Confirmed**

Please arrive 10 minutes prior to your time slot. You can view or manage this booking anytime in the Appointments section.`
      };
      setMessages((prev) => [...prev, confirmMsg]);
    }
  };

  return (
    <div className="ai-assistant-wrapper">
      {/* 1. TOP HEADER TOOLBAR */}
      <div className="ai-header-toolbar">
        <div>
          <div className="ai-header-title-row">
            <h1 className="ai-header-title">Smart AI Medical Assistant</h1>
            <span className="badge badge-info flex items-center gap-1">
              <IconBot className="w-3.5 h-3.5" />
              <span>MediBot Virtual Receptionist</span>
            </span>
          </div>
          <p className="ai-header-subtitle">
            Understand your symptoms, get guided triage, and find the appropriate on-duty doctor.
          </p>
        </div>

        <div className="ai-header-actions">
          <button
            type="button"
            onClick={handleStartNewConversation}
            className="btn btn-secondary btn-sm flex items-center gap-1.5"
            title="Start New Conversation"
          >
            <IconRefresh className="w-4 h-4 text-brand-primary" />
            <span>Start New Conversation</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTranscript}
            className="btn btn-secondary btn-sm flex items-center gap-1.5"
            title="Export Consultation Transcript"
          >
            <IconDownload className="w-4 h-4 text-muted" />
            <span>Export Chat</span>
          </button>
        </div>
      </div>

      {/* 2. MEDICAL SAFETY DISCLAIMER */}
      <div className="ai-disclaimer-callout">
        <IconAlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="ai-disclaimer-text">
          <strong>Medical Safety Notice:</strong> MediBot is an interactive hospital receptionist and educational guidance assistant. It provides general symptom routing and does <strong>NOT diagnose medical conditions or prescribe medications</strong>. If you experience severe, persistent, or worsening symptoms, consult a qualified physician.
          <span className="text-rose-400 font-semibold block mt-0.5">
            🚨 For acute chest pain, severe breathing difficulty, or trauma, dial 112 (India) or 911 immediately.
          </span>
        </div>
      </div>

      {/* 3. CENTERED WIDE CHAT CARD */}
      <div className="ai-chat-card">
        {/* CHAT CARD HEADER: SYMPTOM SELECTION DROPDOWN */}
        <div className="ai-triage-toolbar">
          <div className="relative flex-1" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="ai-dropdown-trigger"
              aria-expanded={isDropdownOpen}
            >
              <span className="flex items-center gap-2">
                <span className="text-base">{currentProblem ? currentProblem.icon : "🩺"}</span>
                <span className="font-semibold text-main">
                  {currentProblem
                    ? currentProblem.label
                    : "What health problem are you facing?"}
                </span>
              </span>
              <IconChevronDown
                className={`w-4 h-4 text-muted transition-transform ${
                  isDropdownOpen ? "rotate-180 text-brand-primary" : ""
                }`}
              />
            </button>

            {/* EXPANDABLE SEARCHABLE DROPDOWN MENU */}
            {isDropdownOpen && (
              <div className="ai-dropdown-panel animate-scaleUp">
                <div className="ai-dropdown-search-wrap">
                  <IconSearch className="w-4 h-4 text-muted" />
                  <input
                    type="text"
                    placeholder="Search health problem (e.g., Headache, Stomach, Eye)..."
                    value={dropdownSearch}
                    onChange={(e) => setDropdownSearch(e.target.value)}
                    className="ai-dropdown-search-input"
                    autoFocus
                  />
                  {dropdownSearch && (
                    <button
                      type="button"
                      onClick={() => setDropdownSearch("")}
                      className="text-muted hover:text-main"
                    >
                      <IconX className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="ai-dropdown-list">
                  {filteredProblems.length > 0 ? (
                    filteredProblems.map((problem) => {
                      const isSelected = currentProblem?.id === problem.id;
                      return (
                        <button
                          key={problem.id}
                          type="button"
                          onClick={() => handleSelectProblem(problem)}
                          className={`ai-dropdown-item ${isSelected ? "selected" : ""}`}
                        >
                          <span className="text-lg">{problem.icon}</span>
                          <div className="flex-1 text-left min-width-0">
                            <div className="font-semibold text-main text-sm">{problem.label}</div>
                            <div className="text-xs text-muted truncate">
                              Specialist: {problem.suggestedSpecialist} • {problem.department}
                            </div>
                          </div>
                          {isSelected && <IconCheck className="w-4 h-4 text-brand-primary shrink-0" />}
                        </button>
                      );
                    })
                  ) : (
                    <div className="p-4 text-center text-xs text-muted">
                      No matching health problem found. You can type your problem below.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {currentProblem && (
            <button
              type="button"
              onClick={() => {
                setCurrentProblem(null);
                setIsDropdownOpen(true);
              }}
              className="btn btn-secondary btn-sm shrink-0"
              title="Change Health Problem"
            >
              Change Problem
            </button>
          )}
        </div>

        {/* CHAT MESSAGES SCROLL LOG */}
        <div className="ai-messages-viewport">
          {messages.map((msg) => {
            const isBot = msg.sender === "ai";

            return (
              <div
                key={msg.id}
                className={`ai-message-row ${isBot ? "bot-row" : "user-row"}`}
              >
                {/* Avatar */}
                <div className={`ai-avatar ${isBot ? "bot-avatar" : "user-avatar"}`}>
                  {isBot ? <IconBot className="w-5 h-5 text-white" /> : (user?.name?.charAt(0) || "U")}
                </div>

                <div className="ai-message-content">
                  {/* Meta tag */}
                  <div className="ai-message-meta">
                    <span className="font-bold text-main">
                      {isBot ? "MediBot" : user?.name || "Patient"}
                    </span>
                    <span>•</span>
                    <span>{msg.time}</span>
                  </div>

                  {/* Standard Bubble */}
                  <div
                    className={`ai-bubble ${
                      isBot
                        ? msg.type === "emergency"
                          ? "ai-bubble-emergency"
                          : "ai-bubble-bot"
                        : "ai-bubble-user"
                    }`}
                  >
                    <div className="whitespace-pre-line leading-relaxed">{msg.text}</div>

                    {/* Interactive Question Option Buttons */}
                    {msg.options && (
                      <div className="ai-quick-options">
                        {msg.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (conversationStep === "duration") handleAnswerDuration(opt.value);
                              else if (conversationStep === "severity") handleAnswerSeverity(opt.value);
                              else if (conversationStep === "other_symptoms") handleAnswerOtherSymptoms(opt.value);
                            }}
                            className="ai-quick-btn"
                          >
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* DOCTOR RECOMMENDATION CARD */}
                  {msg.type === "recommendation" && msg.recommendation && (
                    <div className="ai-recommendation-card animate-slideUp">
                      {/* Notice if no in-house specialist */}
                      {!msg.recommendation.hasInHouseSpecialist && msg.recommendation.noSpecialistNote && (
                        <div className="ai-no-specialist-banner">
                          <IconAlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>{msg.recommendation.noSpecialistNote}</span>
                        </div>
                      )}

                      {/* Doctor Details Bar */}
                      <div className="ai-doc-info-row">
                        <DoctorAvatar doctor={msg.recommendation.doctor} size={60} showStatus />
                        <div className="flex-1 min-width-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="ai-doc-name">{msg.recommendation.doctor.name}</h4>
                            <span className="badge badge-success text-xs">
                              {msg.recommendation.doctor.status || "Active"}
                            </span>
                          </div>
                          <div className="ai-doc-specialty">
                            {msg.recommendation.doctor.specialization} •{" "}
                            <strong className="text-brand-primary">
                              {msg.recommendation.doctor.department}
                            </strong>
                          </div>
                          <div className="ai-doc-meta-pills">
                            <span className="ai-meta-pill">
                              <IconCalendar className="w-3.5 h-3.5" />
                              {msg.recommendation.doctor.experience || "10+ Years Experience"}
                            </span>
                            <span className="ai-meta-pill">
                              <IconClock className="w-3.5 h-3.5" />
                              {msg.recommendation.doctor.availability || "Mon - Fri (09:00 AM - 04:00 PM)"}
                            </span>
                            <span className="ai-meta-pill text-brand-primary font-bold">
                              Fee: ${msg.recommendation.doctor.consultationFee || 150}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Available Slots Preview */}
                      {msg.recommendation.doctor.availableSlots && (
                        <div className="ai-doc-slots-row">
                          <span className="text-xs font-semibold text-muted">Next Slots:</span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {msg.recommendation.doctor.availableSlots.slice(0, 4).map((slot, sIdx) => (
                              <span key={sIdx} className="ai-slot-badge">
                                {slot}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="ai-doc-actions-row">
                        <button
                          type="button"
                          onClick={() => setSelectedDoctorForModal(msg.recommendation.doctor)}
                          className="btn btn-secondary btn-sm flex items-center gap-1.5"
                          title="View Full Physician Dossier"
                        >
                          <IconEye className="w-4 h-4" />
                          <span>View Doctor Profile</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenBookingModal(msg.recommendation.doctor)}
                          className="btn btn-primary btn-sm flex items-center gap-1.5"
                          title="Book an Appointment with this Doctor"
                        >
                          <IconCalendar className="w-4 h-4" />
                          <span>Book Appointment</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentProblem(null);
                            setIsDropdownOpen(true);
                          }}
                          className="btn btn-secondary btn-sm flex items-center gap-1.5 text-slate-200 hover:text-white"
                          title="Ask another question or assess another symptom"
                        >
                          <IconRefresh className="w-4 h-4 text-cyan-300" />
                          <span>Ask Another Question</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* EMERGENCY ALERT CARD */}
                  {msg.type === "emergency" && msg.emergency && (
                    <div className="ai-emergency-card animate-slideUp">
                      <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
                        <IconAlertCircle className="w-5 h-5 animate-pulse" />
                        <span>Immediate Action Required</span>
                      </div>
                      <div className="text-xs text-secondary mt-1 leading-relaxed">
                        For life-threatening medical emergencies, immediate paramedic response is vital. Do not wait for online consultations.
                      </div>
                      <div className="flex items-center gap-3 mt-3 flex-wrap">
                        <a
                          href={`tel:${msg.emergency.phone}`}
                          className="btn btn-primary btn-sm bg-rose-600 hover:bg-rose-700 text-white border-none flex items-center gap-1.5 font-bold"
                        >
                          <IconPhone className="w-4 h-4" />
                          <span>Call Emergency Helpline ({msg.emergency.phone})</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setSelectedDoctorForModal(msg.emergency.doctor)}
                          className="btn btn-secondary btn-sm flex items-center gap-1.5 text-slate-200 hover:text-white"
                        >
                          <IconBed className="w-4 h-4 text-amber-500" />
                          <span>View 24/7 Trauma Unit</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleStartNewConversation}
                          className="btn btn-secondary btn-sm text-slate-200 hover:text-white"
                        >
                          <span>Start New Assessment</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* BOOKING CONFIRMATION ACTION LINK */}
                  {msg.type === "booking-confirmed" && onNavigateToAppointments && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => onNavigateToAppointments()}
                        className="btn btn-secondary btn-sm flex items-center gap-1.5 text-brand-primary font-semibold"
                      >
                        <IconCalendar className="w-4 h-4" />
                        <span>Go to Appointments Module →</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing Animation Indicator */}
          {isTyping && (
            <div className="ai-message-row bot-row">
              <div className="ai-avatar bot-avatar">
                <IconBot className="w-5 h-5 text-white" />
              </div>
              <div className="ai-typing-indicator animate-fadeIn">
                <span className="ai-typing-dot" />
                <span className="ai-typing-dot [animation-delay:0.2s]" />
                <span className="ai-typing-dot [animation-delay:0.4s]" />
                <span className="ai-typing-text">MediBot is analyzing symptoms...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* COMPACT SUGGESTED QUESTIONS CHIPS */}
        <div className="ai-prompt-chips-bar">
          <span className="ai-prompt-chips-label">Quick Prompts:</span>
          <div className="ai-prompt-chips-scroll">
            {COMPACT_PROMPTS.map((promptText, pIdx) => (
              <button
                key={pIdx}
                type="button"
                onClick={() => handleSendQuery(promptText)}
                className="ai-prompt-chip"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>

        {/* INPUT BAR */}
        <div className="ai-input-bar">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Describe your health problem, symptom duration, or ask a question..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="ai-text-input"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isTyping}
              className="btn btn-primary px-5 disabled:opacity-50 shrink-0 font-semibold"
            >
              Send
            </button>
          </form>
          <div className="ai-input-footnote">
            MediCare AI Virtual Receptionist • Rule-Based Healthcare Triage • Does not replace clinical evaluation.
          </div>
        </div>
      </div>

      {/* 4. DOCTOR PROFILE DOSSIER MODAL */}
      <DoctorDetailsModal
        doctor={selectedDoctorForModal}
        isOpen={Boolean(selectedDoctorForModal)}
        onClose={() => setSelectedDoctorForModal(null)}
        onBook={(doc) => {
          setSelectedDoctorForModal(null);
          handleOpenBookingModal(doc);
        }}
      />

      {/* 5. INTEGRATED DOCTOR BOOKING MODAL */}
      {showDirectBookingModal && bookingDoctor && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDirectBookingModal(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-box" style={{ maxWidth: "560px", padding: "1.75rem" }}>
            {/* Close button */}
            <button
              type="button"
              onClick={() => setShowDirectBookingModal(false)}
              className="modal-close-btn"
              title="Close Booking Dialog"
            >
              <IconX className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-border">
              <DoctorAvatar doctor={bookingDoctor} size={48} showStatus />
              <div>
                <h3 className="text-lg font-bold text-main leading-tight">
                  Schedule Consultation with {bookingDoctor.name}
                </h3>
                <div className="text-xs text-brand-primary font-semibold">
                  {bookingDoctor.specialization} • {bookingDoctor.department}
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <form onSubmit={handleConfirmDirectBooking} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Consultation Date</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={bookingForm.date}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Available Time Slot</label>
                  <select
                    value={bookingForm.time}
                    onChange={(e) =>
                      setBookingForm((prev) => ({ ...prev, time: e.target.value }))
                    }
                    className="form-control"
                  >
                    {(
                      bookingDoctor.availableSlots || [
                        "09:00 AM",
                        "10:00 AM",
                        "11:30 AM",
                        "02:00 PM",
                        "03:30 PM"
                      ]
                    ).map((slot, idx) => (
                      <option key={idx} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Reason for Consultation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Consultation for Stomach Pain"
                  value={bookingForm.reason}
                  onChange={(e) =>
                    setBookingForm((prev) => ({ ...prev, reason: e.target.value }))
                  }
                  className="form-control"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Reported Symptoms & Notes</label>
                <textarea
                  rows={2}
                  placeholder="Specific symptoms, duration, or notes for the doctor..."
                  value={bookingForm.notes}
                  onChange={(e) =>
                    setBookingForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="form-control"
                />
              </div>

              <div className="p-3 rounded-lg bg-surface-subtle border border-border text-sm flex items-center justify-between">
                <span className="text-slate-300 font-medium">Standard Consultation Fee:</span>
                <span className="font-bold text-cyan-300 text-base">
                  ${bookingDoctor.consultationFee || 150} USD
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDirectBookingModal(false)}
                  className="btn btn-secondary btn-md"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-md">
                  Confirm & Book Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};