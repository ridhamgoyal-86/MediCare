export const initialPrescriptions = [
  {
    id: "RX-6001",
    patientId: "PAT-1001",
    patientName: "Eleanor Vance",
    doctorId: "DOC-2001",
    doctorName: "Dr. Sarah Jenkins",
    doctorSpecialty: "Interventional Cardiology",
    date: "2026-08-10",
    diagnosis: "Stage 1 Essential Hypertension",
    medications: [
      {
        name: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily (Morning)",
        duration: "30 Days",
        instructions: "Take with full glass of water. Monitor resting BP."
      },
      {
        name: "Atorvastatin",
        dosage: "20mg",
        frequency: "Once daily (Night)",
        duration: "30 Days",
        instructions: "Take after dinner. Avoid grapefruit juice."
      }
    ],
    notes: "Strict low sodium diet. 30 minutes light aerobic exercise daily.",
    followUpDate: "2026-09-10",
    status: "Active"
  },
  {
    id: "RX-6002",
    patientId: "PAT-1002",
    patientName: "Marcus Thorne",
    doctorId: "DOC-2002",
    doctorName: "Dr. Robert Chen",
    doctorSpecialty: "Clinical Neurophysiology",
    date: "2026-08-12",
    diagnosis: "Migraine with Visual Aura",
    medications: [
      {
        name: "Sumatriptan",
        dosage: "50mg",
        frequency: "At onset of aura",
        duration: "15 Days",
        instructions: "May repeat after 2 hours if required. Max 2 tablets in 24 hours."
      },
      {
        name: "Magnesium Glycinate",
        dosage: "400mg",
        frequency: "Nightly before sleep",
        duration: "60 Days",
        instructions: "Take with water to prevent migraine recurrence."
      }
    ],
    notes: "Maintain headache diary. Practice stress reduction and regular sleep schedule.",
    followUpDate: "2026-09-15",
    status: "Active"
  },
  {
    id: "RX-6003",
    patientId: "PAT-1003",
    patientName: "Sophia Martinez",
    doctorId: "DOC-2003",
    doctorName: "Dr. Emily Taylor",
    doctorSpecialty: "Orthopedic Surgery",
    date: "2026-08-15",
    diagnosis: "Right Knee Grade-I ACL Strain",
    medications: [
      {
        name: "Ibuprofen",
        dosage: "400mg",
        frequency: "Twice daily after meals",
        duration: "7 Days",
        instructions: "Take after breakfast and dinner. Do not take on empty stomach."
      },
      {
        name: "Glucosamine Sulfate",
        dosage: "500mg",
        frequency: "Once daily",
        duration: "30 Days",
        instructions: "Cartilage metabolic support."
      }
    ],
    notes: "Wear hinged brace during ambulation. Ice for 15 minutes twice daily.",
    followUpDate: "2026-08-29",
    status: "Active"
  },
  {
    id: "RX-6004",
    patientId: "PAT-1004",
    patientName: "Jameson Blake",
    doctorId: "DOC-2006",
    doctorName: "Dr. Michael Ross",
    doctorSpecialty: "Internal Medicine",
    date: "2026-08-11",
    diagnosis: "Acute Bronchitis Resolution",
    medications: [
      {
        name: "Amoxicillin / Clavulanate",
        dosage: "625mg",
        frequency: "Three times daily",
        duration: "7 Days",
        instructions: "Complete entire course even after symptoms clear."
      },
      {
        name: "Guaifenesin Expectorant Syrup",
        dosage: "10ml",
        frequency: "Every 6 hours as needed",
        duration: "5 Days",
        instructions: "Drink plenty of warm liquids."
      }
    ],
    notes: "Avoid cold liquids and dust exposure. Steam inhalation recommended.",
    followUpDate: "2026-08-25",
    status: "Completed"
  }
];
