import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useHospital } from "../../context/HospitalContext";
import {
  IconBot,
  IconX,
  IconAlertCircle,
  IconCalendar,
  IconStethoscope,
  IconHeartPulse,
  IconCheck
} from "../common/Icons";

const SUGGESTED_PROMPTS = [
  "What are your Cardiology department hours?",
  "Show my upcoming appointments",
  "How do I book an appointment?",
  "What should I bring for my first consultation?",
  "Explain Stage 1 Hypertension in simple terms",
  "What are the symptoms of migraine with aura?",
  "What do I do in a medical emergency?"
];

export const AIAssistantWidget = ({ isEmbedded = false }) => {
  const { user } = useAuth();
  const { doctors, appointments } = useHospital();

  const [isOpen, setIsOpen] = useState(isEmbedded);
  const [messages, setMessages] = useState([
    {
      id: "msg-welcome",
      sender: "ai",
      time: "Just now",
      text: `Hello ${user?.name ? user.name.split(" ")[0] : "there"}! I'm MediBot, your MediCare Virtual Health & Hospital Assistant. I can help you find specialists, review upcoming appointments, understand clinical terms, and guide your hospital visit. How can I assist you today?`
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  // Intelligent Response Generator
  const generateResponse = (query) => {
    const q = query.toLowerCase().trim();

    // 1. Emergency Detection
    if (
      q.includes("chest pain") ||
      q.includes("heart attack") ||
      q.includes("cannot breathe") ||
      q.includes("difficulty breathing") ||
      q.includes("stroke") ||
      q.includes("bleeding heavily") ||
      q.includes("emergency") ||
      q.includes("unconscious")
    ) {
      return {
        text: "🚨 CRITICAL EMERGENCY NOTICE: If you or someone nearby is experiencing acute chest pain, sudden numbness or paralysis, severe breathlessness, or heavy bleeding, please call emergency services immediately (911 / 112) or proceed to the nearest Emergency Room. Our MediCare Emergency Trauma department is open 24/7 on-call.",
        isEmergency: true
      };
    }

    // 2. Upcoming appointments lookup
    if (q.includes("my appointment") || q.includes("upcoming") || q.includes("schedule")) {
      const patientName = user?.name || "Marcus Vance";
      const userApts = appointments.filter(
        (a) =>
          (a.patientName?.toLowerCase().includes(patientName.toLowerCase()) ||
          patientName.toLowerCase().includes(a.patientName?.toLowerCase() || "")) &&
          a.status !== "Cancelled"
      );

      if (userApts.length === 0) {
        return {
          text: `You currently have no scheduled appointments on file. You can easily book a new consultation in the Patient Portal under the 'Find Doctor & Book' tab!`
        };
      }

      const list = userApts
        .map(
          (a) =>
            `• ${a.date} at ${a.time} with ${a.doctorName} (${a.department || 'Specialist'}) — Status: [${a.status}]`
        )
        .join("\n");

      return {
        text: `Here are your active appointments recorded in MediCare:\n\n${list}\n\nPlease arrive 10 minutes prior to your designated consultation slot.`
      };
    }

    // 3. Find doctors or department inquiry
    if (q.includes("doctor") || q.includes("specialist") || q.includes("cardiologist") || q.includes("neurologist") || q.includes("pediatrician")) {
      let matched = doctors;
      if (q.includes("cardio")) matched = doctors.filter(d => d.department === "Cardiology");
      else if (q.includes("neuro")) matched = doctors.filter(d => d.department === "Neurology");
      else if (q.includes("pediatric")) matched = doctors.filter(d => d.department === "Pediatrics");
      else if (q.includes("ortho")) matched = doctors.filter(d => d.department === "Orthopedics");
      else if (q.includes("derma")) matched = doctors.filter(d => d.department === "Dermatology");

      const docList = matched.slice(0, 3).map(
        d => `• ${d.name} (${d.specialization}) — Fee: $${d.consultationFee} | Hours: ${d.availability}`
      ).join("\n");

      return {
        text: `MediCare has verified medical specialists available:\n\n${docList}\n\nYou can book any doctor directly from the 'Find Doctor' section.`
      };
    }

    // 4. Hypertension explanation
    if (q.includes("hypertension") || q.includes("blood pressure") || q.includes("bp")) {
      return {
        text: "Stage 1 Essential Hypertension typically refers to persistent systolic blood pressure between 130–139 mmHg or diastolic between 80–89 mmHg. It means the force of blood against your arterial walls is elevated. General management includes low-sodium nutrition, regular aerobic activity, and physician-prescribed antihypertensives such as Lisinopril."
      };
    }

    // 5. Migraine explanation
    if (q.includes("migraine") || q.includes("aura") || q.includes("headache")) {
      return {
        text: "A migraine with aura is a neurological episode preceded by visual disturbances (such as flashing lights, zigzag lines, or blind spots) or sensory tingling. Common triggers include sleep changes, stress, bright lights, and certain foods. Neurologists often recommend abortive medications (like Triptans) alongside prophylactic magnesium."
      };
    }

    // 6. Preparing for visit
    if (q.includes("prepare") || q.includes("bring") || q.includes("first consultation") || q.includes("visit")) {
      return {
        text: "For your MediCare consultation, we recommend bringing:\n1. A government photo ID and your MediCare Patient ID.\n2. A list of all current prescription medicines and supplements.\n3. Recent diagnostic lab reports or imaging films (MRI/CT/X-ray).\n4. A brief written summary of your symptoms and questions for the physician."
      };
    }

    // 7. General hospital info & department hours
    if (q.includes("hours") || q.includes("timing") || q.includes("department")) {
      return {
        text: "MediCare Outpatient Clinics operate Monday through Saturday from 08:00 AM to 06:00 PM. The Emergency & Acute Trauma unit and Inpatient Intensive Care operate continuously 24 hours a day, 7 days a week."
      };
    }

    // Default Fallback
    return {
      text: "Thank you for asking! I can assist with finding available doctors, checking your appointment schedule, explaining health terms, and guiding clinic preparation. For personal medical diagnosis or urgent care, please consult directly with a qualified MediCare physician."
    };
  };

  const handleSendMessage = (textToSend = null) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: text.trim()
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(text);
      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: response.text,
        isEmergency: response.isEmergency
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 550);
  };

  const handlePromptClick = (prompt) => {
    handleSendMessage(prompt);
  };

  if (isEmbedded) {
    return (
      <div className="card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column", height: "650px" }}>
        {/* Header */}
        <div style={{ padding: "1rem 1.25rem", background: "var(--brand-primary)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <IconBot className="w-5 h-5" />
            </div>
            <div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "800", margin: 0, color: "#fff" }}>MediCare Virtual AI Assistant</h3>
              <span style={{ fontSize: "0.72rem", opacity: 0.9 }}>Clinical knowledge base • Live EHR Query • Educational</span>
            </div>
          </div>
          <span className="badge" style={{ background: "rgba(255,255,255,0.25)", color: "#fff", fontSize: "0.7rem" }}>Active Assistant</span>
        </div>

        {/* Disclaimer Bar */}
        <div style={{ background: "var(--warning-light)", padding: "0.5rem 1rem", fontSize: "0.725rem", color: "var(--text-main)", borderBottom: "1px solid var(--border-main)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <IconAlertCircle className="w-4 h-4 text-amber-500" style={{ flexShrink: 0 }} />
          <span><strong>Medical Disclaimer:</strong> Informational and navigation assistance only. Not a medical diagnosis or substitute for professional medical advice.</span>
        </div>

        {/* Messages Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem", background: "var(--bg-app)" }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.sender === "user" ? "flex-end" : "flex-start",
                maxWidth: "80%"
              }}
            >
              <div
                style={{
                  background: m.sender === "user" ? "var(--brand-primary)" : m.isEmergency ? "var(--danger-light)" : "var(--bg-surface)",
                  color: m.sender === "user" ? "#ffffff" : m.isEmergency ? "var(--danger-color)" : "var(--text-main)",
                  padding: "0.85rem 1.15rem",
                  borderRadius: m.sender === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  border: m.isEmergency ? "2px solid var(--danger-color)" : "1px solid var(--border-main)",
                  fontSize: "0.875rem",
                  lineHeight: 1.5,
                  whiteSpace: "pre-line"
                }}
              >
                {m.text}
              </div>
              <div
                style={{
                  fontSize: "0.78rem",
                  color: "#cbd5e1",
                  marginTop: "0.25rem",
                  textAlign: m.sender === "user" ? "right" : "left",
                  padding: "0 0.35rem",
                  fontWeight: "500"
                }}
              >
                {m.sender === "user" ? "You" : "MediBot Assistant"} • {m.time}
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.6rem 1rem", background: "var(--bg-surface)", borderRadius: "16px", border: "1px solid var(--border-main)" }}>
              <span className="auth-spinner" style={{ width: "14px", height: "14px" }} />
              <span style={{ fontSize: "0.825rem", color: "#cbd5e1", fontWeight: "500" }}>MediBot is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompt Chips */}
        <div style={{ padding: "0.6rem 1rem", background: "var(--bg-surface)", borderTop: "1px solid var(--border-main)", display: "flex", gap: "0.4rem", overflowX: "auto", whiteSpace: "nowrap" }}>
          {SUGGESTED_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handlePromptClick(p)}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: "0.72rem", padding: "0.3rem 0.65rem", flexShrink: 0 }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div style={{ padding: "0.85rem 1rem", background: "var(--bg-surface)", borderTop: "1px solid var(--border-main)" }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{ display: "flex", gap: "0.5rem" }}
          >
            <input
              type="text"
              placeholder="Ask about hospital hours, doctors, health advice, or appointments..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="form-control"
              style={{ flex: 1, fontSize: "0.85rem" }}
            />
            <button type="submit" className="btn btn-primary btn-md" disabled={!inputText.trim()}>
              Send
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* FLOATING ACTION LAUNCHER BUTTON */}
      <div style={{ position: "fixed", bottom: "1.75rem", right: "1.75rem", zIndex: 9999 }}>
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="ai-floating-trigger-btn"
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--brand-primary) 0%, #0369a1 100%)",
              color: "#ffffff",
              border: "none",
              boxShadow: "0 8px 24px rgba(2, 132, 199, 0.4)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              transition: "transform 0.2s"
            }}
            title="Open MediCare AI Health Assistant"
          >
            <IconBot className="w-7 h-7" />
            <span
              style={{
                position: "absolute",
                top: "-2px",
                right: "-2px",
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                background: "#10b981",
                border: "2px solid #ffffff"
              }}
            />
          </button>
        )}

        {/* FLOATING EXPANDED CHAT POPUP */}
        {isOpen && (
          <div
            className="ai-floating-popup"
            style={{
              width: "380px",
              height: "530px",
              background: "var(--bg-surface)",
              borderRadius: "16px",
              boxShadow: "0 16px 40px rgba(15, 23, 42, 0.25)",
              border: "1px solid var(--border-main)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden"
            }}
          >
            {/* Header */}
            <div style={{ padding: "0.75rem 1rem", background: "var(--brand-primary)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <IconBot className="w-4 h-4" />
                </div>
                <div>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "800", margin: 0, color: "#fff" }}>MediBot Assistant</h4>
                  <span style={{ fontSize: "0.68rem", opacity: 0.9 }}>Virtual Clinical Helper</span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer" }}>
                <IconX className="w-5 h-5" />
              </button>
            </div>

            {/* Disclaimer */}
            <div style={{ background: "var(--warning-light)", padding: "0.4rem 0.75rem", fontSize: "0.68rem", color: "var(--text-main)", borderBottom: "1px solid var(--border-main)" }}>
              ⚠️ Informational only. In a life-threatening emergency, call 911 immediately.
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: "auto", padding: "0.85rem", display: "flex", flexDirection: "column", gap: "0.65rem", background: "var(--bg-app)" }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.sender === "user" ? "flex-end" : "flex-start",
                    maxWidth: "88%"
                  }}
                >
                  <div
                    style={{
                      background: m.sender === "user" ? "var(--brand-primary)" : m.isEmergency ? "var(--danger-light)" : "var(--bg-surface)",
                      color: m.sender === "user" ? "#ffffff" : m.isEmergency ? "var(--danger-color)" : "var(--text-main)",
                      padding: "0.65rem 0.85rem",
                      borderRadius: m.sender === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                      border: m.isEmergency ? "1px solid var(--danger-color)" : "1px solid var(--border-main)",
                      fontSize: "0.825rem",
                      lineHeight: 1.4,
                      whiteSpace: "pre-line"
                    }}
                  >
                    {m.text}
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "#cbd5e1",
                      marginTop: "0.2rem",
                      textAlign: m.sender === "user" ? "right" : "left",
                      fontWeight: "500"
                    }}
                  >
                    {m.time}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div style={{ alignSelf: "flex-start", fontSize: "0.8rem", color: "#cbd5e1", padding: "0.4rem 0.75rem", background: "var(--bg-surface)", borderRadius: "10px", fontWeight: "500" }}>
                  MediBot is thinking...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div style={{ padding: "0.5rem 0.6rem", background: "var(--bg-surface)", borderTop: "1px solid var(--border-main)", display: "flex", gap: "0.4rem", overflowX: "auto" }}>
              {SUGGESTED_PROMPTS.slice(0, 4).map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePromptClick(p)}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: "0.78rem", padding: "0.3rem 0.6rem", whiteSpace: "nowrap", color: "#e2e8f0" }}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <div style={{ padding: "0.6rem 0.75rem", background: "var(--bg-surface)", borderTop: "1px solid var(--border-main)" }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                style={{ display: "flex", gap: "0.4rem" }}
              >
                <input
                  type="text"
                  placeholder="Ask MediBot..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="form-control"
                  style={{ flex: 1, fontSize: "0.8rem", padding: "0.4rem 0.65rem" }}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={!inputText.trim()}>
                  Send
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
