/**
 * Orion Care — Precision Response Engine v3.0
 * Generates focused markdown answers from live MongoDB context.
 * Each function answers ONE specific question — no data dumping.
 */
import { getPrimaryIntent } from "./intentDetector.js";
import { buildFollowUpQuestions } from "./suggestQuestions.js";

// ── Formatting helpers ──
const tel  = (n, label) => n ? `[${label || n}](tel:${n.replace(/[^\d+]/g, "")})` : null;
const mail = (e, label) => e ? `[${label || e}](mailto:${e})` : null;
const link = (url, label) => url ? `[${label || url}](${url.startsWith("http") ? url : "https://" + url})` : null;

function doctorTable(doctors, showSlots = false) {
  const header = showSlots
    ? "| Doctor | Specialty | Fee | Open Slots |\n|--------|-----------|-----|------------|\n"
    : "| Doctor | Specialty | Experience | Fee | Language |\n|--------|-----------|------------|-----|----------|\n";
  const rows = doctors.map(d =>
    showSlots
      ? `| **${d.name}** | ${d.specialty || "—"} | ₹${d.consultationFee || "—"} | ${(d.availableSlots || []).slice(0, 4).join(", ") || "No slots"} |`
      : `| **${d.name}** | ${d.specialty || "—"} | ${d.experienceYears ? `${d.experienceYears} yrs` : "—"} | ₹${d.consultationFee || "—"} | ${(d.languages || []).join(", ") || "—"} |`
  ).join("\n");
  return header + rows;
}

function unavailable(topic) {
  return {
    answer: `## ${topic}\n\n**Summary:** This information is not currently available in our records.\n\nPlease contact reception for assistance:\n- **Phone:** [7397114399](tel:+917397114399)\n- **Email:** [chitramuthuvinayagam@gmail.com](mailto:chitramuthuvinayagam@gmail.com)`,
    sources: ["fallback"], followUpQuestions: ["What are the OPD timings?", "How do I contact the hospital?"], mode: "db-empty",
  };
}

export function buildDynamicAnswer(question, context, extras = {}) {
  const primary = context.primary || getPrimaryIntent(context.intents);
  const h       = context.raw?.hospital;
  const sources = context.sections.map(s => s.type);

  // ── Appointment action results (highest priority) ──
  if (extras.appointmentResult?.status === "cancelled") {
    const a = extras.appointmentResult;
    return {
      answer: `## Appointment Cancelled ✓\n\n**Summary:** Your appointment has been successfully cancelled.\n\n**Details**\n- **Booking ID:** \`${a._id}\`\n- **Doctor:** ${a.doctorName || "—"}\n- **Status:** Cancelled\n\n**Actions**\n- [Book a new appointment](/appointments)`,
      sources: ["appointments"], followUpQuestions: buildFollowUpQuestions("manage_appointment", context.intents, context.raw, question), mode: "action-cancel",
    };
  }

  if (extras.appointmentResult && !extras.appointmentResult.error) {
    const a = extras.appointmentResult;
    return {
      answer: `## Appointment Confirmed ✓\n\n**Summary:** Your appointment has been successfully booked.\n\n| Field | Details |\n|-------|--------|\n| **Booking ID** | \`${a._id}\` |\n| **Doctor** | ${a.doctorName} |\n| **Department** | ${a.department} |\n| **Date** | ${new Date(a.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} |\n| **Slot** | **${a.slotTime}** |\n| **Type** | ${a.consultationType} |\n| **Status** | Pending approval |\n\n**Important Notes**\n- Arrive 15 minutes early with a valid ID and previous medical reports.\n- You will receive a confirmation once staff approves the booking.\n\n**Actions**\n- [View your appointments](/appointments)`,
      sources: ["appointments"], followUpQuestions: ["Can I cancel my appointment?", "What documents should I bring?", "What are consultation charges?"],
      mode: "action-book", appointmentId: a._id,
    };
  }

  if (extras.slotOffer) {
    const o = extras.slotOffer;
    return {
      answer: `## Available Slots — ${o.doctorName}\n\n**Summary:** Here are the open time slots for **${o.doctorName}** on **${new Date(o.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}**.\n\n${o.slots.map((s, i) => `${i + 1}. **${s}**`).join("\n")}\n\n**Consultation Fee:** ₹${o.fee ?? "—"}\n\n**Important Notes**\n- Reply with slot number or time to confirm. Example: *"Book slot 2"* or *"Book 10:30 AM"*\n\n**Actions**\n- [Book via appointments page](/appointments)`,
      sources: ["doctors","appointments"], followUpQuestions: o.slots.slice(0, 3).map((s, i) => `Book slot ${i + 1} — ${s}`),
      mode: "slot-offer",
    };
  }

  if (extras.appointmentError) {
    return {
      answer: `## Appointment Issue\n\n**Summary:** ${extras.appointmentError}\n\n**Actions**\n- [Book appointment online](/appointments)\n- [View available doctors](/doctors)`,
      sources: ["appointments"], followUpQuestions: ["Show available doctors", "Book appointment tomorrow", "What departments are available?"], mode: "action-error",
    };
  }

  // ── EMERGENCY ──
  if (primary === "emergency") {
    const services = context.raw?.emergency || [];
    const lines = services.length
      ? services.map(s => `- **${s.name}:** ${tel(s.phone) || "—"} · ${s.location || "On campus"} ${s.is24x7 ? "_(24/7)_" : ""}`).join("\n")
      : [
          h?.emergencyPhone && `- **Emergency Line:** ${tel(h.emergencyPhone, h.emergencyPhone)}`,
          h?.ambulancePhone && `- **Ambulance:** ${tel(h.ambulancePhone, h.ambulancePhone)}`,
        ].filter(Boolean).join("\n") || "- Call 102 or 108 for emergency services.";
    return {
      answer: `## 🚨 Emergency Services\n\n**Summary:** Please seek immediate medical attention.\n\n**Emergency Contacts**\n${lines}\n\n**Emergency Department:** Ground Floor, Gate 2 — **Open 24/7**\n\n**Important Notes**\n- For life-threatening emergencies, call the emergency line first.\n- Walk-in emergency care is available at any time.`,
      sources: ["emergency","live-database"], followUpQuestions: ["Where is the ICU?", "What is the ambulance number?", "Is there a trauma center?"], mode: "dynamic-emergency",
    };
  }

  // ── TIMINGS ──
  if (primary === "timings") {
    const t = context.sections.find(s => s.type === "timings")?.data || {};
    if (!t.opdTimings && !h?.opdTimings) return unavailable("OPD Timings");
    const opd = t.opdTimings || h?.opdTimings;
    const vis = t.visitingHours || h?.visitingHours;
    const emer = t.emergencyTimings || "24/7 (Always open)";
    return {
      answer: `## Hospital Timings\n\n**Summary:** Here are the current operating hours.\n\n| Department | Hours |\n|------------|-------|\n| OPD (Outpatient) | **${opd}** |\n| Visiting Hours | **${vis || "10 AM – 12 PM, 5 PM – 7 PM"}** |\n| Emergency | **${emer}** |\n| Pharmacy | **8 AM – 10 PM** |\n| Laboratory | **7 AM – 8 PM** |\n\n**Actions**\n- [Book an appointment](/appointments)`,
      sources: ["hospital","live-database"], followUpQuestions: ["How do I book an appointment?", "Which doctors are available today?", "What is the emergency number?"],
      mode: "dynamic-timings",
    };
  }

  // ── CONTACT ──
  if (primary === "contact") {
    if (!h) return unavailable("Contact Information");
    const parts = [];
    if (h.phone)          parts.push(`- **Main Reception:** ${tel(h.phone, h.phone)}`);
    if (h.emergencyPhone) parts.push(`- **Emergency:** ${tel(h.emergencyPhone, h.emergencyPhone)} _(24/7)_`);
    if (h.ambulancePhone) parts.push(`- **Ambulance:** ${tel(h.ambulancePhone, h.ambulancePhone)}`);
    if (h.email)          parts.push(`- **Email:** ${mail(h.email, h.email)}`);
    if (h.website)        parts.push(`- **Website:** ${link(h.website, "Visit Website")}`);
    if (h.address)        parts.push(`- **Address:** ${h.address}${h.city ? ", " + h.city : ""}`);
    return {
      answer: `## Contact Information\n\n**Summary:** Here are all the ways to reach Orion Care Hospital.\n\n${parts.join("\n")}\n\n**Actions**\n- [Book Appointment](/appointments)\n- [View Departments](/departments)`,
      sources: ["hospital","live-database"], followUpQuestions: ["What are the OPD timings?", "How do I book an appointment?", "Where is the hospital located?"],
      mode: "dynamic-contact",
    };
  }

  // ── DOCTOR AVAILABILITY ──
  if (primary === "doctor_availability") {
    const items = context.raw?.doctorsAvailable || [];
    const date  = items[0]?.date || context.sections.find(s => s.type === "doctor_availability")?.date;
    if (!items.length) {
      return {
        answer: `## Doctor Availability\n\n**Summary:** No doctors with open slots were found for the requested date.\n\nThis could be because:\n- All slots are booked for that day\n- No doctors are scheduled on that day\n\n**Actions**\n- [Try booking online](/appointments)\n- [View all doctors](/doctors)`,
        sources: ["doctors","live-database"], followUpQuestions: ["Show available doctors this week", "Book appointment tomorrow", "List all cardiologists"],
        mode: "dynamic-doctors-empty",
      };
    }
    const dateLabel = date ? new Date(date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "the requested date";
    return {
      answer: `## Doctors Available — ${dateLabel}\n\n**Summary:** ${items.length} doctor(s) have open slots on **${dateLabel}**.\n\n${doctorTable(items, true)}\n\n**Important Notes**\n- Reply with doctor name and slot to book. Example: *"Book Dr. Sharma at 10:00 AM"*\n\n**Actions**\n- [Book Appointment](/appointments)`,
      sources: ["doctors","appointments","live-database"], followUpQuestions: items.slice(0, 2).map(d => `Book appointment with ${d.name}`),
      mode: "dynamic-availability",
    };
  }

  // ── DOCTORS ──
  if (primary === "doctors" || primary === "book_appointment") {
    const doctors = context.raw?.doctors || [];
    if (!doctors.length) {
      return {
        answer: `## Doctor Search\n\n**Summary:** No doctors found matching your search criteria.\n\nTry:\n- A different specialty name\n- Removing gender/language filters\n- Searching by department instead\n\n**Actions**\n- [Browse all doctors](/doctors)`,
        sources: ["doctors","live-database"], followUpQuestions: ["Show all doctors", "List cardiologists", "Who is available tomorrow?"],
        mode: "dynamic-doctors-empty",
      };
    }
    const note = primary === "book_appointment"
      ? "\n\n**Important Notes**\n- To check availability, ask: *\"Is Dr. [Name] available tomorrow?\"*\n- To book, say: *\"Book appointment with Dr. [Name] tomorrow\"*"
      : "";
    return {
      answer: `## Doctors — ${doctors.length} Result(s)\n\n**Summary:** Found **${doctors.length}** doctor(s) matching your criteria.\n\n${doctorTable(doctors)}${note}\n\n**Actions**\n- [View All Doctors](/doctors)\n- [Book Appointment](/appointments)`,
      sources: ["doctors","live-database"], followUpQuestions: [
        ...doctors.slice(0, 2).map(d => `Book appointment with ${d.name}`),
        "Who is available tomorrow?",
      ],
      mode: "dynamic-doctors",
    };
  }

  // ── DEPARTMENTS ──
  if (primary === "departments") {
    const depts = context.raw?.departments || [];
    if (!depts.length) return unavailable("Departments");
    const rows = depts.map(d =>
      `| **${d.name}** | ${d.floor || "—"} | ${d.headDoctor?.name || "—"} | ${d.workingHours || h?.opdTimings || "—"} | ${d.contactExtension ? `Ext. ${d.contactExtension}` : "—"} |`
    ).join("\n");
    return {
      answer: `## Hospital Departments\n\n**Summary:** ${depts.length} active departments.\n\n| Department | Floor | Head Doctor | Hours | Contact |\n|------------|-------|------------|-------|--------|\n${rows}\n\n**Actions**\n- [View Departments](/departments)`,
      sources: ["departments","live-database"], followUpQuestions: buildFollowUpQuestions("departments", context.intents, context.raw, question),
      mode: "dynamic-departments",
    };
  }

  // ── LAB ──
  if (primary === "lab") {
    const tests = context.raw?.labTests || [];
    if (!tests.length) return { answer: `## Laboratory Tests\n\n**Summary:** The specific test you're looking for was not found in our current catalog.\n\nPlease contact the lab directly:\n- **Laboratory Desk:** Ground Floor, East Wing\n- **Phone:** ${tel(h?.phone, h?.phone) || "Reception"}\n\n**Actions**\n- [View Lab Tests](/laboratory)`, sources: ["lab"], followUpQuestions: ["Book a CBC blood test", "What is the price of MRI?", "How long for lab reports?"], mode: "dynamic-lab-empty" };
    const rows = tests.map(t =>
      `| **${t.name}** | ${t.category || "—"} | ₹${t.price || "—"} | ${t.duration || "—"} | ${t.reportTime || "24–48 hrs"} |`
    ).join("\n");
    return {
      answer: `## Laboratory Tests — ${tests.length} Result(s)\n\n**Summary:** ${tests.length} test(s) from our live catalog.\n\n| Test Name | Category | Price | Duration | Report Time |\n|-----------|----------|-------|----------|-------------|\n${rows}\n\n${tests[0]?.preparation ? `**Preparation:** ${tests[0].preparation}` : ""}\n\n**Actions**\n- [Book Lab Test](/laboratory)`,
      sources: ["lab","live-database"], followUpQuestions: buildFollowUpQuestions("lab", context.intents, context.raw, question),
      mode: "dynamic-lab",
    };
  }

  // ── LAB REPORTS ──
  if (primary === "lab_reports") {
    const orders = context.raw?.labOrders || [];
    if (!orders.length) return { answer: `## Lab Reports\n\n**Summary:** No recent lab orders found in your account.\n\n**Actions**\n- [Book a Lab Test](/laboratory)`, sources: ["lab"], followUpQuestions: ["Book a blood test", "What tests are available?"], mode: "dynamic-lab-reports-empty" };
    const rows = orders.map(o => `| ${(o.testNames || []).join(", ") || "—"} | ${o.status} | ${o.completedAt ? new Date(o.completedAt).toLocaleDateString("en-IN") : "Pending"} | ${o.reportUrl ? `[Download Report](${o.reportUrl})` : "—"} |`).join("\n");
    return {
      answer: `## Your Lab Reports\n\n**Summary:** ${orders.length} recent lab order(s) found.\n\n| Tests | Status | Completed | Report |\n|-------|--------|-----------|--------|\n${rows}`,
      sources: ["lab","live-database"], followUpQuestions: ["Book another test", "What tests are available?"], mode: "dynamic-lab-reports",
    };
  }

  // ── PHARMACY ──
  if (primary === "pharmacy") {
    const meds = context.raw?.medicines || [];
    if (!meds.length) {
      return {
        answer: `## Pharmacy\n\n**Summary:** The medicine you're looking for was not found in our current inventory.\n\nOur pharmacy stocks:\n- Prescription and OTC medicines\n- Medical supplies and equipment\n- Nutritional supplements\n\n**Location:** Ground Floor, West Wing\n**Hours:** 8:00 AM – 10:00 PM\n\n**Actions**\n- [View Pharmacy](/pharmacy)`,
        sources: ["pharmacy"], followUpQuestions: ["Is Paracetamol available?", "Do you have insulin?", "What are pharmacy hours?"], mode: "dynamic-pharmacy-empty",
      };
    }
    const rows = meds.map(m =>
      `| **${m.name}** | ${m.genericName || "—"} | ₹${m.price || "—"} | ${m.stock ?? "—"} units | ${m.prescriptionRequired ? "Yes ⚠️" : "No"} | ${m.isAvailable ? "✅ In stock" : "❌ Out of stock"} |`
    ).join("\n");
    return {
      answer: `## Pharmacy Inventory — ${meds.length} Result(s)\n\n**Summary:** Live medicine availability from our pharmacy system.\n\n| Medicine | Generic Name | Price | Stock | Rx Required | Status |\n|----------|-------------|-------|-------|-------------|--------|\n${rows}\n\n**Pharmacy Hours:** 8:00 AM – 10:00 PM\n\n**Actions**\n- [Visit Pharmacy](/pharmacy)`,
      sources: ["pharmacy","live-database"], followUpQuestions: buildFollowUpQuestions("pharmacy", context.intents, context.raw, question),
      mode: "dynamic-pharmacy",
    };
  }

  // ── INSURANCE ──
  if (primary === "insurance") {
    const providers = context.raw?.insurance || [];
    if (!providers.length) return unavailable("Insurance Information");
    const sections = providers.map(ins => {
      const parts = [
        `### ${ins.provider}`,
        ins.coverageDetails && `- **Coverage:** ${ins.coverageDetails}`,
        ins.plans?.length && `- **Plans:** ${ins.plans.join(", ")}`,
        ins.claimProcess && `- **Claim Process:** ${ins.claimProcess}`,
        ins.requiredDocuments?.length && `- **Documents Required:** ${ins.requiredDocuments.join(", ")}`,
        ins.contactEmail && `- **Insurance Desk:** ${mail(ins.contactEmail, "insurance@orioncare.health")}`,
        ins.contactPhone && `- **Phone:** ${tel(ins.contactPhone, ins.contactPhone)}`,
      ].filter(Boolean);
      return parts.join("\n");
    }).join("\n\n");
    const summary = providers.length === 1 ? `Yes, we accept **${providers[0].provider}** with cashless facility.` : `${providers.length} insurance provider(s) accepted.`;
    return {
      answer: `## Insurance Coverage\n\n**Summary:** ${summary}\n\n${sections}\n\n**Actions**\n- [View Insurance](/insurance)`,
      sources: ["insurance","live-database"], followUpQuestions: buildFollowUpQuestions("insurance", context.intents, context.raw, question),
      mode: "dynamic-insurance",
    };
  }

  // ── BLOOD BANK ──
  if (primary === "blood") {
    const stock = context.raw?.bloodStock || [];
    if (!stock.length) return unavailable("Blood Bank");
    const rows = stock.map(s => {
      const status = s.units > 10 ? "✅ Available" : s.units > 0 ? "⚠️ Low stock" : "❌ Unavailable";
      return `| **${s.bloodGroup}** | ${s.units} units | ${status} | ${s.donationTimings || "Mon–Sat 9 AM – 5 PM"} |`;
    }).join("\n");
    const contactLine = h?.emergencyPhone ? `**Blood Bank Contact:** ${tel(h.emergencyPhone, "Emergency Line")}` : "";
    return {
      answer: `## Blood Bank Inventory\n\n**Summary:** Live blood availability from our bank.\n\n| Blood Group | Units | Status | Donation Hours |\n|-------------|-------|--------|----------------|\n${rows}\n\n${contactLine}\n\n**Actions**\n- [Visit Blood Bank](/blood-bank)`,
      sources: ["blood","live-database"], followUpQuestions: buildFollowUpQuestions("blood", context.intents, context.raw, question),
      mode: "dynamic-blood",
    };
  }

  // ── HOSPITAL INFO ──
  if (primary === "hospital" || primary === "policies") {
    if (!h) return unavailable("Hospital Information");
    const parts = [
      h.name && `**Name:** ${h.name}`,
      h.tagline && `**Tagline:** _${h.tagline}_`,
      h.address && `**Address:** ${h.address}${h.city ? ", " + h.city : ""}`,
      h.facilities?.length && `**Facilities:** ${h.facilities.slice(0, 8).join(", ")}`,
      h.parking && `**Parking:** ${h.parking}`,
      h.cafeteria && `**Cafeteria:** ${h.cafeteria}`,
      h.wifi && `**Wi-Fi:** ${h.wifi}`,
      h.statistics?.beds && `**Total Beds:** ${h.statistics.beds}`,
    ].filter(Boolean).map(p => `- ${p}`).join("\n");
    return {
      answer: `## Hospital Information\n\n**Summary:** Orion Care Hospital (formerly City Care Hospital).\n\n${parts}\n\n**Actions**\n- [About Hospital](/hospital)`,
      sources: ["hospital","live-database"], followUpQuestions: ["What are the OPD timings?", "How do I contact the hospital?", "What facilities are available?"],
      mode: "dynamic-hospital",
    };
  }

  // ── FAQ ──
  if (primary === "faq") {
    const faqs = context.raw?.faqs || [];
    if (!faqs.length) return unavailable("FAQ");
    const body = faqs.map(f => `**Q: ${f.question}**\n\n${f.answer}`).join("\n\n---\n\n");
    return {
      answer: `## Frequently Asked Questions\n\n${body}`,
      sources: ["faq","live-database"], followUpQuestions: buildFollowUpQuestions("faq", context.intents, context.raw, question),
      mode: "dynamic-faq",
    };
  }

  // ── APPOINTMENTS (general view) ──
  if (primary === "appointments") {
    const count = context.raw?.appointmentCountToday ?? 0;
    return {
      answer: `## Appointments\n\n**Summary:** ${count} appointments scheduled for today.\n\n**How to Book an Appointment**\n1. Choose your department\n2. Select a doctor\n3. Pick an available slot\n4. Confirm your booking\n\nYou can also ask me: *"Book appointment with cardiologist tomorrow"*\n\n**Actions**\n- [Book Appointment](/appointments)\n- [View My Appointments](/appointments)`,
      sources: ["appointments","live-database"], followUpQuestions: ["Book appointment with cardiologist tomorrow", "Who is available today?", "Cancel my appointment"],
      mode: "dynamic-appointments",
    };
  }

  // ── BILLING ──
  if (primary === "billing") {
    const doctors = context.raw?.doctors || context.raw?.doctorsAvailable || [];
    const feeLines = doctors.slice(0, 5).map(d => `- **${d.name}** (${d.specialty}): ₹${d.consultationFee || "—"}`).join("\n");
    return {
      answer: `## Billing & Consultation Fees\n\n**Summary:** Consultation fees vary by doctor and specialty.\n\n${feeLines || "Please contact reception for fee information."}\n\n**Payment Methods:** Cash, Card, UPI, Netbanking, Insurance\n**Billing Counter:** Ground Floor, Lobby\n\n**Actions**\n- [View Doctors](/doctors)`,
      sources: ["billing","live-database"], followUpQuestions: ["Do you accept insurance?", "What are OPD charges?", "How do I pay my bill?"],
      mode: "dynamic-billing",
    };
  }

  // ── GENERAL FALLBACK ──
  if (h) {
    const contactParts = [
      h.phone && tel(h.phone, h.phone),
      h.email && mail(h.email, h.email),
      h.emergencyPhone && `Emergency: ${tel(h.emergencyPhone, h.emergencyPhone)}`,
    ].filter(Boolean).join(" · ");
    return {
      answer: `## Orion Care Hospital Assistant\n\n**Summary:** I can help you with doctors, appointments, lab tests, pharmacy, blood bank, insurance, and more.\n\n**Popular Questions:**\n- What are the OPD timings?\n- Show available cardiologists\n- Book appointment with Dr. [Name] tomorrow\n- Is Paracetamol available?\n- Do you accept Star Health Insurance?\n- What is the blood bank status?\n\n${contactParts ? `**Contact:** ${contactParts}` : ""}`,
      sources: ["hospital"], followUpQuestions: ["What are the OPD timings?", "Show available doctors", "How do I book an appointment?", "Emergency contact numbers"],
      mode: "dynamic-general",
    };
  }

  // If even hospital info is missing, respond with the static fallback message
  return {
    answer: `## Orion Care Hospital\n\n**Summary:** I couldn't find that information in the hospital database.\n\nPlease try one of these common questions, or contact us directly:\n\n- What are the OPD timings?\n- Show available doctors today\n- Book appointment with cardiologist\n- Is paracetamol available?\n- Do you accept Star Health Insurance?\n- What is the blood bank status?\n\n**Contact:** [+91-73971-14399](tel:+917397114399) · [chitramuthuvinayagam@gmail.com](mailto:chitramuthuvinayagam@gmail.com)`,
    sources: [], followUpQuestions: ["What are the OPD timings?", "Show available doctors", "How do I book an appointment?", "Emergency contact numbers"],
    mode: "dynamic-no-data",
  };
}
