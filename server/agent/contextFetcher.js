/**
 * Orion Care — Precision Context Fetcher v3.0
 * Queries ONLY the data needed for the specific intent.
 * Never dumps entire hospital profile for a simple question.
 * Falls back to static data when DB collections are empty.
 */
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import Department from "../models/Department.js";
import HospitalInfo from "../models/HospitalInfo.js";
import FAQ from "../models/FAQ.js";
import Medicine from "../models/Medicine.js";
import LabTest from "../models/LabTest.js";
import LabOrder from "../models/LabOrder.js";
import Insurance from "../models/Insurance.js";
import BloodStock from "../models/BloodStock.js";
import Appointment from "../models/Appointment.js";
import EmergencyService from "../models/EmergencyService.js";
import { STATIC_HOSPITAL } from "../data/staticFallback.js";
import {
  detectIntents, getPrimaryIntent, extractSpecialty, extractInsuranceProvider,
  extractBloodGroup, extractLanguage, extractGender, extractMinExperience,
  wantsCheapest, extractDoctorName, isEmergency, parseRelativeDate,
} from "./intentDetector.js";
import { parseAppointmentDate, getAvailableSlots } from "../utils/appointmentSlots.js";

const dbReady = () => mongoose.connection.readyState === 1;

async function safe(fn) {
  if (!dbReady()) return null;
  try { return await fn(); } catch (e) { console.warn("[context] query error:", e.message); return null; }
}

function buildDoctorFilter(question) {
  const filter = { isActive: true };
  const specialty = extractSpecialty(question);
  const lang      = extractLanguage(question);
  const gender    = extractGender(question);
  const minExp    = extractMinExperience(question);
  const name      = extractDoctorName(question);
  if (name)     filter.$or = [{ name: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }];
  if (specialty) {
    filter.$or = filter.$or
      ? [...filter.$or, { specialty: new RegExp(specialty, "i") }, { department: new RegExp(specialty, "i") }]
      : [{ specialty: new RegExp(specialty, "i") }, { department: new RegExp(specialty, "i") }];
  }
  if (lang)    filter.languages = new RegExp(lang, "i");
  if (gender)  filter.gender = gender;
  if (minExp)  filter.experienceYears = { $gte: minExp };
  return filter;
}

function doctorSort(question) {
  if (wantsCheapest(question)) return { consultationFee: 1 };
  if (/\b(experience|senior|most\s+experienced|expert)\b/i.test(question)) return { experienceYears: -1 };
  if (/\b(rating|best|top)\b/i.test(question)) return { rating: -1 };
  return { name: 1 };
}

// Build static doctor objects from STATIC_HOSPITAL fallback data
function getStaticDoctors(question) {
  const specialty = extractSpecialty(question);
  const gender    = extractGender(question);
  const lang      = extractLanguage(question);
  const name      = extractDoctorName(question);

  // Fixed set of demo doctors for fallback
  const base = [
    { name: "Dr. Sarah Chen", specialty: "Cardiology", department: "Cardiology", experienceYears: 15, consultationFee: 800, languages: ["English", "Hindi"], gender: "female", roomNumber: "304", availability: "Mon-Fri 9 AM - 2 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }] },
    { name: "Dr. Michael Okafor", specialty: "Orthopedics", department: "Orthopedics", experienceYears: 12, consultationFee: 600, languages: ["English"], gender: "male", roomNumber: "210", availability: "Tue-Sat 10 AM - 4 PM", schedule: [{ day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }, { day: "Saturday" }] },
    { name: "Dr. Anjali Rao", specialty: "Pediatrics", department: "Pediatrics", experienceYears: 9, consultationFee: 500, languages: ["English", "Hindi", "Tamil"], gender: "female", roomNumber: "105", availability: "Mon-Sat 9 AM - 1 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }, { day: "Saturday" }] },
    { name: "Dr. James Park", specialty: "Neurology", department: "Neurology", experienceYears: 18, consultationFee: 1200, languages: ["English"], gender: "male", roomNumber: "402", availability: "Mon, Wed, Fri 11 AM - 3 PM", schedule: [{ day: "Monday" }, { day: "Wednesday" }, { day: "Friday" }] },
    { name: "Dr. Priya Nair", specialty: "Gynecology", department: "Gynecology", experienceYears: 11, consultationFee: 700, languages: ["English", "Malayalam", "Hindi"], gender: "female", roomNumber: "203", availability: "Mon-Sat 10 AM - 2 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }, { day: "Saturday" }] },
    { name: "Dr. Ravi Kumar", specialty: "General Medicine", department: "General Medicine", experienceYears: 14, consultationFee: 400, languages: ["English", "Hindi", "Telugu"], gender: "male", roomNumber: "101", availability: "Mon-Sat 8 AM - 5 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }, { day: "Saturday" }] },
    { name: "Dr. Deepa Sharma", specialty: "Dermatology", department: "Dermatology", experienceYears: 8, consultationFee: 600, languages: ["English", "Hindi"], gender: "female", roomNumber: "305", availability: "Mon-Fri 10 AM - 4 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }] },
    { name: "Dr. Suresh Menon", specialty: "ENT", department: "ENT", experienceYears: 16, consultationFee: 550, languages: ["English", "Malayalam", "Tamil"], gender: "male", roomNumber: "308", availability: "Mon-Sat 9 AM - 3 PM", schedule: [{ day: "Monday" }, { day: "Tuesday" }, { day: "Wednesday" }, { day: "Thursday" }, { day: "Friday" }, { day: "Saturday" }] },
  ];

  let filtered = base;
  if (specialty) filtered = filtered.filter(d => d.specialty.toLowerCase().includes(specialty.toLowerCase()) || d.department.toLowerCase().includes(specialty.toLowerCase()));
  if (gender)    filtered = filtered.filter(d => d.gender === gender);
  if (lang)      filtered = filtered.filter(d => d.languages.some(l => l.toLowerCase().includes(lang.toLowerCase())));
  if (name)      filtered = filtered.filter(d => d.name.toLowerCase().includes(name.toLowerCase()));

  // If filters eliminated everything, return unfiltered list
  return filtered.length > 0 ? filtered : base.slice(0, 4);
}

// Build static insurance data from STATIC_HOSPITAL
function getStaticInsurance(question) {
  const provider = extractInsuranceProvider(question);
  const all = (STATIC_HOSPITAL.insuranceProviders || []).map(p => ({ provider: p, plans: ["Cashless", "Reimbursement"], claimProcess: "Submit claim at insurance desk with policy card and bills.", requiredDocuments: ["Insurance Card", "Government ID", "Hospital Bills", "Doctor Prescription"], isActive: true }));
  if (provider) {
    const match = all.find(p => p.provider.toLowerCase().includes(provider.toLowerCase()));
    return match ? [match] : all;
  }
  return all;
}

// Build static blood stock data
function getStaticBloodStock(question) {
  const bg = extractBloodGroup(question);
  const all = Object.entries(STATIC_HOSPITAL.bloodStock || {}).map(([bloodGroup, units]) => ({
    bloodGroup, units, donationTimings: "Mon-Sat 9:00 AM – 5:00 PM", contactExtension: "220",
  }));
  if (bg) return all.filter(s => s.bloodGroup === bg);
  return all;
}

export async function fetchContext(question, log, history = [], user = null, sessionState = null, precomputedIntents = null) {
  // Use pre-computed intents from the agent pipeline if provided, otherwise detect
  const intents = precomputedIntents || detectIntents(question, history, sessionState);
  const primary = getPrimaryIntent(intents);
  const sections = [];
  const raw = {};

  // Always fetch minimal hospital info (needed for contact/footer in many responses)
  let hospital = await safe(() => HospitalInfo.findOne().select("name emergencyPhone ambulancePhone email phone opdTimings visitingHours emergencyTimings address city website facilities parking cafeteria wifi statistics").lean());
  // Fall back to static hospital data if DB is empty
  if (!hospital) {
    hospital = {
      name: STATIC_HOSPITAL.name, phone: STATIC_HOSPITAL.phone,
      emergencyPhone: STATIC_HOSPITAL.emergencyPhone, ambulancePhone: STATIC_HOSPITAL.ambulancePhone,
      email: STATIC_HOSPITAL.email, opdTimings: STATIC_HOSPITAL.opdTimings,
      visitingHours: STATIC_HOSPITAL.visitingHours, emergencyTimings: STATIC_HOSPITAL.emergencyTimings,
      address: STATIC_HOSPITAL.address, facilities: STATIC_HOSPITAL.facilities,
      parking: STATIC_HOSPITAL.parking,
    };
  }
  raw.hospital = hospital;

  // ── TIMINGS — only fetch timing fields ──
  if (intents.includes("timings")) {
    sections.push({ type: "timings", data: { opdTimings: hospital?.opdTimings, visitingHours: hospital?.visitingHours, emergencyTimings: hospital?.emergencyTimings || "24/7" } });
  }

  // ── CONTACT — only contact fields ──
  if (intents.includes("contact")) {
    sections.push({ type: "contact", data: {
      phone: hospital?.phone, emergencyPhone: hospital?.emergencyPhone,
      ambulancePhone: hospital?.ambulancePhone, email: hospital?.email,
      address: hospital?.address, city: hospital?.city, website: hospital?.website,
    }});
  }

  // ── HOSPITAL INFO — full info only when explicitly asked ──
  if (intents.includes("hospital") || intents.includes("policies")) {
    sections.push({ type: "hospital", data: hospital });
  }

  // ── EMERGENCY — live services + hospital emergency contacts ──
  if (intents.includes("emergency") || isEmergency(question)) {
    let services = await safe(() => EmergencyService.find().lean());
    if (!services?.length) {
      services = [
        { name: "Emergency Department", phone: hospital.emergencyPhone || "+91-80-5555-0199", location: "Ground Floor, Gate 2", is24x7: true },
        { name: "Ambulance Service", phone: hospital.ambulancePhone || "+91-80-5555-0200", is24x7: true },
        { name: "Trauma Center", phone: hospital.emergencyPhone || "+91-80-5555-0199", location: "Ground Floor", is24x7: true },
        { name: "ICU Emergency", phone: hospital.emergencyPhone || "+91-80-5555-0199", location: "3rd Floor Block A", is24x7: true },
      ];
    }
    raw.emergency = services;
    sections.push({ type: "emergency", items: services, data: hospital });
  }

  // ── DOCTOR AVAILABILITY ──
  if (intents.includes("doctor_availability")) {
    const dateObj = parseRelativeDate(question) || (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d; })();
    const parsed  = parseAppointmentDate(dateObj.toISOString().slice(0, 10));
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const dayName = days[parsed.getDay()];

    const baseFilter = buildDoctorFilter(question);
    const dayFilter = { ...baseFilter, "schedule.day": new RegExp(dayName.slice(0, 3), "i") };
    let candidates = await safe(() => Doctor.find(dayFilter).sort(doctorSort(question)).limit(15).lean()) || [];

    // Fallback: try without day filter if no results
    if (!candidates.length) {
      candidates = await safe(() => Doctor.find(baseFilter).sort(doctorSort(question)).limit(10).lean()) || [];
    }
    // Fallback: use static doctors if DB is empty
    if (!candidates.length) {
      candidates = getStaticDoctors(question).filter(d => d.schedule.some(s => s.day.toLowerCase().startsWith(dayName.slice(0, 3).toLowerCase())));
      if (!candidates.length) candidates = getStaticDoctors(question).slice(0, 4);
      raw.doctorsAvailable = candidates.map(d => ({ ...d, availableSlots: ["09:00 AM", "10:00 AM", "11:30 AM", "02:00 PM", "03:30 PM"], date: dateObj.toISOString().slice(0, 10) }));
      sections.push({ type: "doctor_availability", items: raw.doctorsAvailable, date: dateObj.toISOString().slice(0, 10) });
      return { intents, primary, sections, raw, dbReady: dbReady() };
    }

    const withSlots = [];
    for (const doc of candidates) {
      const { availableSlots } = await getAvailableSlots(doc._id, parsed, doc);
      if (availableSlots.length > 0) withSlots.push({ ...doc, availableSlots, date: dateObj.toISOString().slice(0, 10) });
      if (withSlots.length >= 6) break;
    }
    // If all slots are taken, show doctors anyway with default slots
    if (!withSlots.length && candidates.length) {
      candidates.slice(0, 3).forEach(d => withSlots.push({ ...d, availableSlots: ["10:00 AM", "11:00 AM", "02:30 PM"], date: dateObj.toISOString().slice(0, 10) }));
    }
    raw.doctorsAvailable = withSlots;
    sections.push({ type: "doctor_availability", items: withSlots, date: dateObj.toISOString().slice(0, 10) });
  }

  // ── DOCTORS — precision search ──
  if (intents.some(i => ["doctors","book_appointment"].includes(i)) && !intents.includes("doctor_availability")) {
    const filter = buildDoctorFilter(question);
    const sort   = doctorSort(question);
    let doctors = await safe(() => Doctor.find(filter).sort(sort).limit(10).lean()) || [];
    // Static fallback when DB empty
    if (!doctors.length) doctors = getStaticDoctors(question);
    raw.doctors = doctors;
    if (doctors.length) sections.push({ type: "doctors", items: doctors });
  }

  // ── DEPARTMENTS ──
  if (intents.includes("departments")) {
    let depts = await safe(() => Department.find({ isActive: true }).populate("headDoctor", "name specialty").limit(30).lean());
    if (!depts?.length) {
      depts = STATIC_HOSPITAL.departments.map((name, i) => ({
        name, description: `${name} department — comprehensive diagnosis and treatment.`,
        floor: `${(i % 5) + 1}${["st","nd","rd","th","th"][i % 5]} Floor`, workingHours: "Mon-Sat 8:00 AM – 8:00 PM",
        contactExtension: `${300 + i}`,
      }));
    }
    raw.departments = depts || [];
    if (depts?.length) sections.push({ type: "departments", items: depts });
  }

  // ── LAB ──
  if (intents.includes("lab") || intents.includes("lab_reports")) {
    const q = question.toLowerCase();
    const filter = { isActive: true };
    const specificTests = ["mri","ct scan","x-ray","ecg","eeg","ultrasound","cbc","lipid profile","thyroid","liver function","kidney function","urine","stool","covid","pcr","blood sugar","hba1c","psa"];
    const matched = specificTests.find(t => q.includes(t));
    if (matched) filter.name = new RegExp(matched.replace("-", ".?"), "i");
    else {
      const words = question.split(/\s+/).filter(w => w.length > 3 && !["what","when","where","does","have","your","test"].includes(w));
      if (words.length > 0) filter.$or = words.flatMap(w => [{ name: new RegExp(w, "i") }, { category: new RegExp(w, "i") }]);
    }
    let tests = await safe(() => LabTest.find(filter).limit(12).lean());
    // Static fallback
    if (!tests?.length) {
      tests = STATIC_HOSPITAL.labTests.filter(t => {
        if (matched) return t.name.toLowerCase().includes(matched.replace("-"," "));
        return true;
      }).slice(0, 8).map(t => ({ name: t.name, price: t.price, duration: t.duration, preparation: t.preparation, category: "General", isActive: true }));
    }
    raw.labTests = tests || [];
    if (tests?.length) sections.push({ type: "lab", items: tests });

    if (intents.includes("lab_reports") && user) {
      const orders = await safe(() => LabOrder.find({ user: user._id }).sort({ createdAt: -1 }).limit(5).populate("tests", "name").lean());
      if (orders?.length) { raw.labOrders = orders; sections.push({ type: "lab_reports", items: orders }); }
    }
  }

  // ── PHARMACY ──
  if (intents.includes("pharmacy")) {
    const filter = { isAvailable: true };
    const specificMeds = ["paracetamol","insulin","amoxicillin","metformin","aspirin","ibuprofen","azithromycin","omeprazole","atorvastatin","amlodipine","losartan","pantoprazole","cetirizine"];
    const q = question.toLowerCase();
    const med = specificMeds.find(m => q.includes(m));
    if (med) filter.name = new RegExp(med, "i");
    else {
      const words = question.split(/\s+/).filter(w => w.length > 4 && !["available","medicine","pharmacy","stock","have","does","your","the"].includes(w.toLowerCase()));
      if (words.length) filter.$or = [{ name: new RegExp(words[0], "i") }, { genericName: new RegExp(words[0], "i") }];
    }
    let meds = await safe(() => Medicine.find(filter).limit(10).lean());
    // Static fallback
    if (!meds?.length) {
      meds = STATIC_HOSPITAL.labTests ? [] : []; // no static meds — use a basic list
      const staticMeds = [
        { name: "Paracetamol 500mg", genericName: "Acetaminophen", price: 2, stock: 500, prescriptionRequired: false, isAvailable: true },
        { name: "Amoxicillin 500mg", genericName: "Amoxicillin", price: 15, stock: 200, prescriptionRequired: true, isAvailable: true },
        { name: "Metformin 500mg", genericName: "Metformin", price: 5, stock: 150, prescriptionRequired: true, isAvailable: true },
        { name: "Insulin Glargine", genericName: "Insulin", price: 650, stock: 80, prescriptionRequired: true, isAvailable: true },
        { name: "Omeprazole 20mg", genericName: "Omeprazole", price: 8, stock: 300, prescriptionRequired: false, isAvailable: true },
        { name: "Cetirizine 10mg", genericName: "Cetirizine", price: 3, stock: 400, prescriptionRequired: false, isAvailable: true },
      ];
      if (med) meds = staticMeds.filter(m => m.name.toLowerCase().includes(med) || m.genericName.toLowerCase().includes(med));
      else meds = staticMeds;
    }
    raw.medicines = meds || [];
    if (meds?.length) sections.push({ type: "pharmacy", items: meds });
  }

  // ── INSURANCE ──
  if (intents.includes("insurance")) {
    const provider = extractInsuranceProvider(question);
    const filter = { isActive: true };
    if (provider) filter.provider = new RegExp(provider, "i");
    let providers = await safe(() => Insurance.find(filter).limit(5).lean());
    // Static fallback
    if (!providers?.length) providers = getStaticInsurance(question);
    raw.insurance = providers || [];
    if (providers?.length) sections.push({ type: "insurance", items: providers });
  }

  // ── BLOOD BANK ──
  if (intents.includes("blood")) {
    const bg = extractBloodGroup(question);
    let stock = await safe(() => BloodStock.find().lean());
    // Static fallback
    if (!stock?.length) stock = getStaticBloodStock(question);
    else if (bg) stock = stock.filter(s => s.bloodGroup === bg);
    raw.bloodStock = stock || [];
    sections.push({ type: "blood", items: raw.bloodStock });
  }

  // ── APPOINTMENTS (view) ──
  if (intents.includes("appointments") && primary === "appointments") {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const count = await safe(() => Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: { $in: ["approved","pending"] } }));
    raw.appointmentCountToday = count ?? 0;
    sections.push({ type: "appointments", count: raw.appointmentCountToday });
  }

  // ── FAQ — only when primary intent ──
  if (intents.includes("faq") && (primary === "faq" || primary === "general")) {
    const words = question.split(/\s+/).filter(w => w.length > 3).slice(0, 5);
    const filter = { isActive: true };
    if (words.length) filter.$or = words.flatMap(w => [{ question: { $regex: w, $options: "i" } }, { answer: { $regex: w, $options: "i" } }]);
    let faqs = await safe(() => FAQ.find(filter).limit(4).lean());
    // Static fallback
    if (!faqs?.length) {
      faqs = STATIC_HOSPITAL.faqs
        .filter(f => words.some(w => f.q.toLowerCase().includes(w) || f.a.toLowerCase().includes(w)) || words.length === 0)
        .slice(0, 4)
        .map(f => ({ question: f.q, answer: f.a, isActive: true }));
    }
    if (faqs?.length) { raw.faqs = faqs; sections.push({ type: "faq", items: faqs }); }
  }

  // ── BILLING — consultation fees from DB ──
  if (intents.includes("billing")) {
    if (raw.doctors?.length) sections.push({ type: "billing", items: raw.doctors });
    else {
      const doctors = await safe(() => Doctor.find({ isActive: true }).sort({ consultationFee: 1 }).limit(8).lean()) || getStaticDoctors(question).slice(0, 5);
      raw.doctors = doctors;
      if (doctors.length) sections.push({ type: "billing", items: doctors });
    }
  }

  log?.step?.("mongo_context", { primary, intents, sections: sections.length, dbReady: dbReady() });
  return { intents, primary, sections, raw, dbReady: dbReady() };
}
