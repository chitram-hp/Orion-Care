/**
 * Rule-based response builder — works without OpenAI.
 * Produces structured Markdown answers from retrieved context.
 */
import { STATIC_HOSPITAL } from "../data/staticFallback.js";
import { detectIntents, extractInsuranceProvider, extractBloodGroup, extractSpecialty, isEmergency } from "./intentDetector.js";

function followUps(intents, question) {
  const base = [
    "How do I book an appointment?",
    "What are the OPD timings?",
    "Which insurance companies are accepted?",
    "What laboratory tests are available?",
    "How do I contact the hospital?",
  ];
  const extra = [];
  if (intents.includes("insurance")) extra.push("How do I claim insurance?", "Is cashless treatment available?");
  if (intents.includes("doctors")) extra.push("Which cardiologists are available?", "What are consultation fees?");
  if (intents.includes("lab")) extra.push("How much is an MRI?", "How long for lab reports?");
  if (intents.includes("blood")) extra.push("Can I donate blood?", "What are donation timings?");
  if (intents.includes("appointments") || intents.includes("book_appointment")) extra.push("Which doctors are available tomorrow?");
  return [...new Set([...extra, ...base])].slice(0, 5);
}

function contactBlock(h) {
  const hospital = h || STATIC_HOSPITAL;
  return `**Contact Information**\n- Phone: ${hospital.phone}\n- Emergency: ${hospital.emergencyPhone}\n- Email: ${hospital.email || hospital.insuranceEmail}\n- Insurance Desk: ${hospital.insuranceEmail || "insurance@citycarehospital.com"}`;
}

export function buildFallbackAnswer(question, context, extras = {}) {
  const intents = context.intents || detectIntents(question);
  const h = context.raw?.hospital || STATIC_HOSPITAL;
  const q = question.toLowerCase();

  if (isEmergency(question)) {
    return {
      answer: `## 🚨 Medical Emergency\n\n**Summary:** This may be a medical emergency. Please seek immediate help.\n\n**Important Notes:**\n- Call Emergency: **${h.emergencyPhone || STATIC_HOSPITAL.emergencyPhone}**\n- Ambulance: **${h.ambulancePhone || STATIC_HOSPITAL.ambulancePhone}**\n- Go to Emergency Department: Ground Floor, Gate 2 (24/7)\n\n${contactBlock(h)}`,
      sources: ["emergency"],
      followUpQuestions: ["Where is the emergency entrance?", "How do I call an ambulance?", "Is trauma center available?"],
      mode: "fallback-emergency",
    };
  }

  if (extras.appointmentError) {
    return {
      answer: `## Appointment\n\n**Summary:** ${extras.appointmentError}\n\n**Important Notes:**\n- You can book via the [Appointments](/appointments) page\n- Call ${h.phone} for assistance\n\n${contactBlock(h)}`,
      sources: ["appointments"],
      followUpQuestions: followUps(["appointments"], question),
      mode: "fallback-appointment-error",
    };
  }

  if (extras.appointmentResult && extras.appointmentResult.status === "cancelled") {
    return {
      answer: `## ✅ Appointment Cancelled\n\n**Summary:** ${extras.appointmentResult.message || "Your appointment has been cancelled."}\n\n**Booking ID:** ${extras.appointmentResult._id}\n\n${contactBlock(h)}`,
      sources: ["appointments"],
      followUpQuestions: ["How do I book a new appointment?", "Which doctors are available tomorrow?"],
      mode: "fallback-cancel",
    };
  }

  if (extras.appointmentResult) {
    const a = extras.appointmentResult;
    return {
      answer: `## ✅ Appointment Booked\n\n**Summary:** Your appointment request has been submitted.\n\n**Details:**\n- **Booking ID:** ${a._id}\n- **Doctor:** ${a.doctorName}\n- **Department:** ${a.department}\n- **Date:** ${new Date(a.date).toLocaleString()}\n- **Slot:** ${a.slotTime}\n- **Status:** ${a.status} (pending staff approval)\n\n**Important Notes:**\n- Arrive 15 minutes early with ID and prior reports.\n- To cancel or reschedule, visit Appointments or ask me to cancel.\n\n${contactBlock(h)}`,
      sources: ["appointments", "live-database"],
      followUpQuestions: ["Can I reschedule my appointment?", "What are consultation charges?", "Which documents should I bring?"],
      mode: "fallback-booking",
      appointmentId: a._id,
    };
  }

  if (intents.includes("insurance") || extractInsuranceProvider(question)) {
    const provider = extractInsuranceProvider(question);
    const list = context.raw?.insurance || [];
    const match = provider ? list.find((p) => p.provider.toLowerCase().includes(provider)) : list.find((p) => /star health/i.test(p.provider));

    if (match || provider) {
      const name = match?.provider || provider;
      return {
        answer: `## ✅ Insurance — ${name}\n\n**Summary:** Yes, our hospital accepts **${name}** insurance.\n\n**Coverage includes:**\n${(match?.plans || ["Cashless Treatment", "Emergency Admission", "Surgery", "OPD (selected plans)"]).map((p) => `- ${p}`).join("\n")}\n\n**Claim Process:**\n${match?.claimProcess || "Submit claim form with bills at the insurance desk within 30 days."}\n\n**Required Documents:**\n${(match?.requiredDocuments || ["Insurance Card", "Government ID", "Doctor Prescription", "Hospital Bills"]).map((d) => `- ${d}`).join("\n")}\n\n${contactBlock(h)}`,
        sources: ["insurance", "live-database"],
        followUpQuestions: followUps(["insurance"], question),
        mode: "fallback-insurance",
      };
    }
    return {
      answer: `## Insurance Providers\n\n**Summary:** We accept ${list.length || 40}+ insurance providers.\n\n**Accepted insurers include:**\n${(list.slice(0, 10).map((p) => p.provider) || STATIC_HOSPITAL.insuranceProviders).map((p) => `- ${p}`).join("\n")}\n\n${contactBlock(h)}`,
      sources: ["insurance"],
      followUpQuestions: followUps(["insurance"], question),
      mode: "fallback-insurance-list",
    };
  }

  if (intents.includes("blood") || extractBloodGroup(question)) {
    const bg = extractBloodGroup(question);
    const stock = context.raw?.bloodStock || Object.entries(STATIC_HOSPITAL.bloodStock).map(([bloodGroup, units]) => ({ bloodGroup, units }));
    const item = bg ? stock.find((s) => s.bloodGroup === bg) : null;
    if (bg && item) {
      const avail = item.units > 0;
      return {
        answer: `## Blood Bank — ${bg}\n\n**Summary:** ${avail ? `**${bg} is available** with **${item.units} units** in stock.` : `**${bg} is currently low/unavailable.** Please contact the blood bank.`}\n\n**Details:**\n- Blood Group: ${bg}\n- Units Available: ${item.units}\n- Timings: Mon–Sat 9:00 AM – 5:00 PM\n- Location: Ground Floor, Block B\n- Emergency Ext: 220\n\n${contactBlock(h)}`,
        sources: ["blood_bank", "live-database"],
        followUpQuestions: followUps(["blood"], question),
        mode: "fallback-blood",
      };
    }
    return {
      answer: `## Blood Bank Inventory\n\n**Summary:** Current blood stock at City Care Hospital.\n\n**Availability:**\n${stock.map((s) => `- **${s.bloodGroup}:** ${s.units} units`).join("\n")}\n\n**Donation:** Mon–Sat 9 AM – 5 PM | Ext: 220\n\n${contactBlock(h)}`,
      sources: ["blood_bank"],
      followUpQuestions: followUps(["blood"], question),
      mode: "fallback-blood-all",
    };
  }

  if (intents.includes("lab")) {
    const tests = context.raw?.labTests || STATIC_HOSPITAL.labTests;
    const byCategory = {};
    for (const t of tests) {
      const cat = t.category || "General";
      if (!byCategory[cat]) byCategory[cat] = [];
      byCategory[cat].push(t);
    }
    let details = "";
    for (const [cat, items] of Object.entries(byCategory)) {
      details += `\n**${cat}:**\n${items.slice(0, 8).map((t) => `- ${t.name}: ₹${t.price} | ${t.duration || "N/A"} | Prep: ${t.preparation || "As advised"}`).join("\n")}\n`;
    }
    return {
      answer: `## Laboratory Services\n\n**Summary:** We offer a comprehensive range of diagnostic tests.\n\n**Available Tests:**${details}\n**Important Notes:**\n- Routine reports: 4–8 hours\n- Specialized tests: 24–48 hours\n- Location: Ground Floor, Diagnostics Block\n\n${contactBlock(h)}`,
      sources: ["lab", "live-database"],
      followUpQuestions: followUps(["lab"], question),
      mode: "fallback-lab",
    };
  }

  if (intents.includes("doctors") || intents.includes("book_appointment")) {
    const doctors = context.raw?.doctors || [];
    const specialty = extractSpecialty(question);
    if (doctors.length) {
      return {
        answer: `## ${specialty || "Doctor"} Directory\n\n**Summary:** Here are available specialists matching your query.\n\n**Doctors:**\n${doctors.map((d) => `- **${d.name}** — ${d.specialty}, ${d.department}\n  - Experience: ${d.experienceYears || "N/A"} yrs | Fee: ₹${d.consultationFee || "N/A"}\n  - Languages: ${(d.languages || []).join(", ") || "English, Hindi"}\n  - Room: ${d.roomNumber || "N/A"} | ${d.availability || "Mon–Sat"}`).join("\n\n")}\n\n**To book:** Say *"Book appointment with [doctor name] tomorrow"* or visit [Appointments](/appointments).\n\n${contactBlock(h)}`,
        sources: ["doctors", "live-database"],
        followUpQuestions: followUps(["doctors", "appointments"], question),
        mode: "fallback-doctors",
      };
    }
  }

  if (intents.includes("departments")) {
    const depts = context.raw?.departments || STATIC_HOSPITAL.departments.map((n) => ({ name: n }));
    return {
      answer: `## Hospital Departments\n\n**Summary:** City Care Hospital has **${depts.length}** departments.\n\n**Departments:**\n${depts.map((d) => `- **${d.name}**${d.floor ? ` — ${d.floor}` : ""}${d.workingHours ? ` | ${d.workingHours}` : ""}`).join("\n")}\n\n${contactBlock(h)}`,
      sources: ["departments", "live-database"],
      followUpQuestions: followUps(["departments"], question),
      mode: "fallback-departments",
    };
  }

  if (intents.includes("pharmacy") || /insulin/i.test(q)) {
    const meds = context.raw?.medicines || [];
    const insulin = meds.filter((m) => /insulin/i.test(m.name));
    if (/insulin/i.test(q)) {
      const avail = insulin.some((m) => m.stock > 0);
      return {
        answer: `## Pharmacy — Insulin\n\n**Summary:** ${avail ? "✅ Insulin is **available** at our pharmacy." : "Insulin availability varies — please call pharmacy to confirm current stock."}\n\n${insulin.length ? `**Details:**\n${insulin.map((m) => `- ${m.name}: ₹${m.price}, Stock: ${m.stock} (Rx required)`).join("\n")}` : ""}\n\n**Pharmacy Timings:** 24/7, Ground Floor\n\n${contactBlock(h)}`,
        sources: ["pharmacy"],
        followUpQuestions: followUps(["pharmacy"], question),
        mode: "fallback-pharmacy",
      };
    }
  }

  if (intents.includes("hospital") || /timing|parking|opd|visiting/i.test(q)) {
    return {
      answer: `## ${h.name || "City Care Hospital"}\n\n**Summary:** ${h.tagline || STATIC_HOSPITAL.tagline}\n\n**Details:**\n- **OPD Timings:** ${h.opdTimings || STATIC_HOSPITAL.opdTimings}\n- **Visiting Hours:** ${h.visitingHours || STATIC_HOSPITAL.visitingHours}\n- **Emergency:** ${h.emergencyTimings || "24/7"}\n- **Parking:** ${h.parking || STATIC_HOSPITAL.parking}\n- **Pharmacy:** ${h.pharmacy || STATIC_HOSPITAL.pharmacy}\n- **Address:** ${h.address || STATIC_HOSPITAL.address}\n\n**Facilities:** ${(h.facilities || STATIC_HOSPITAL.facilities).slice(0, 10).join(", ")}\n\n${contactBlock(h)}`,
      sources: ["hospital", "live-database"],
      followUpQuestions: followUps(["hospital"], question),
      mode: "fallback-hospital",
    };
  }

  if (intents.includes("emergency")) {
    const services = context.raw?.emergency || [];
    return {
      answer: `## Emergency Services\n\n**Summary:** Our emergency department is **open 24/7**.\n\n**Services:**\n${services.map((s) => `- **${s.name}:** ${s.phone} | ${s.location || ""}`).join("\n")}\n\n**Important Notes:**\n- Emergency entrance: Ground Floor, Gate 2\n- Ambulance: ${h.ambulancePhone || STATIC_HOSPITAL.ambulancePhone}\n\n${contactBlock(h)}`,
      sources: ["emergency"],
      followUpQuestions: followUps(["emergency"], question),
      mode: "fallback-emergency-info",
    };
  }

  if (intents.includes("appointments") || intents.includes("book_appointment")) {
    return {
      answer: `## Appointments\n\n**Summary:** You can book appointments online, by phone, or through this chat.\n\n**How to Book:**\n1. Select department → doctor → date → slot\n2. Or say: *"Book appointment with cardiologist tomorrow"*\n3. Call: ${h.phone}\n4. Visit: [Appointments Page](/appointments)\n\n**Cancellation:** Via Appointments page or call reception 24h before.\n**Teleconsultation:** Available when booking.\n\n${contactBlock(h)}`,
      sources: ["appointments"],
      followUpQuestions: followUps(["appointments"], question),
      mode: "fallback-appointments",
    };
  }

  const faqs = context.raw?.faqs || [];
  if (faqs.length) {
    const best = faqs[0];
    return {
      answer: `## ${best.question}\n\n**Summary:** ${best.answer}\n\n**Related Information:**\n${faqs.slice(1, 3).map((f) => `- ${f.question}`).join("\n")}\n\n${contactBlock(h)}`,
      sources: ["faq", "live-database"],
      followUpQuestions: followUps(intents, question),
      mode: "fallback-faq",
    };
  }

  const contextText = context.sections?.map((s) => s.text).filter(Boolean).join("\n\n");
  if (contextText) {
    return {
      answer: `## Hospital Information\n\n**Summary:** Here is what I found in our hospital records.\n\n**Details:**\n${contextText.split("\n").map((l) => l.startsWith("-") ? l : `- ${l}`).join("\n")}\n\n${contactBlock(h)}`,
      sources: ["live-database"],
      followUpQuestions: followUps(intents, question),
      mode: "fallback-context",
    };
  }

  return {
    answer: `## Hospital Assistant\n\n**Summary:** I can help with doctors, appointments, lab tests, pharmacy, insurance, blood bank, and emergency services.\n\n**Important Notes:**\nThe requested specific information is currently unavailable in our hospital records. Please try rephrasing or contact us directly.\n\n${contactBlock(h)}`,
    sources: [],
    followUpQuestions: followUps(["general"], question),
    mode: "fallback-generic",
  };
}
