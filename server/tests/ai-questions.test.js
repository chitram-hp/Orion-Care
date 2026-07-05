/**
 * AI question test suite — 300+ hospital questions.
 * Run: node tests/ai-questions.test.js
 * Requires: server running, seeded DB, patient1@test.com account
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { askHospitalAgent } from "../agent/hospitalAgent.js";
import User from "../models/User.js";

const FORBIDDEN = [/sorry,?\s*something went wrong/i, /^error$/i, /internal server error/i];

const QUESTION_TEMPLATES = [
  // Hospital (40)
  ...["What are the OPD timings?", "Where is the ICU located?", "Do you have parking?", "Where is the pharmacy?",
    "Is there an ATM?", "What facilities are available?", "Do you have wheelchair access?", "Where is the cafeteria?",
    "How many branches do you have?", "What are visiting hours?", "Hospital phone number?", "Hospital email?",
    "Is WiFi available?", "Where are you located?", "What is the hospital address?", "NICU location?",
    "Trauma center location?", "Blood bank location?", "Cafeteria timings?", "ATM location?",
    "Parking charges?", "Hospital history?", "Hospital vision?", "Hospital mission?",
    "How to contact hospital?", "Online consultation available?", "Valet parking?", "Wheelchair rental?",
    "Hospital awards?", "Number of beds?", "Emergency timings?", "OPD Sunday timings?",
    "Main gate location?", "Visitor policy?", "Hospital website?", "Reception contact?",
    "Ambulance number?", "Emergency number?", "Hospital name?", "What departments exist?"],
  // Doctors (40)
  ...["Who is the best cardiologist?", "Which doctor speaks Tamil?", "Who is available tomorrow?",
    "List orthopedic doctors", "Who is the department head?", "Cardiologists list", "Neurology doctors",
    "Pediatric doctors", "Doctors with 15 years experience", "Female doctors available",
    "Doctor consultation fee?", "Which doctor speaks Hindi?", "Dermatology specialists",
    "ENT doctors", "Oncology doctors", "Psychiatry doctors", "Ophthalmology doctors",
    "Find cardiologist", "Doctor in Cardiology", "Who treats heart problems?",
    "Best neurologist", "Orthopedic surgeon", "Gynecologist available", "Urologist list",
    "Pulmonology doctor", "Nephrology specialist", "Gastroenterology doctor", "Dental department doctor",
    "Radiology doctor", "Emergency doctor", "Doctor room numbers", "Doctor languages spoken",
    "Senior doctors", "Junior doctors", "Doctor qualifications", "Doctor experience years",
    "Doctor availability Monday", "Doctor schedule", "Book with cardiologist", "Find doctor by name"],
  // Appointments (30)
  ...["How do I book an appointment?", "Can I cancel my appointment?", "Do you have appointments today?",
    "Which slots are available tomorrow?", "Can I book online?", "Book appointment with cardiologist tomorrow",
    "Schedule appointment with neurologist", "Appointment teleconsultation", "Reschedule appointment",
    "Appointment approval process", "Today's appointments count", "Book appointment with orthopedist",
    "Appointment cancellation policy", "Walk-in appointments?", "Emergency appointment?",
    "Appointment confirmation", "Appointment booking steps", "OPD appointment", "Specialist appointment",
    "Appointment fees", "Appointment duration", "Book for tomorrow", "Available doctors tomorrow",
    "Appointment with pediatrician", "Appointment department selection", "Appointment slot timing",
    "Book appointment online", "Appointment status check", "Pending appointments", "Approved appointments"],
  // Lab (35)
  ...["Do you perform MRI?", "How much is a blood test?", "Can I download reports?", "How long will reports take?",
    "What laboratory tests are available?", "MRI price", "CT scan cost", "ECG test price",
    "CBC test price", "Thyroid test", "Liver function test", "Kidney function test",
    "Blood sugar test", "Vitamin D test", "Lipid profile price", "X-ray available?",
    "Ultrasound test", "COVID test", "EEG test", "Lab test preparation",
    "Lab timings", "Lab location", "Emergency lab?", "Report delivery time",
    "Online lab reports?", "Lab test booking", "Pathology tests", "Radiology tests",
    "Biochemistry tests", "Hematology tests", "Lab test duration", "Fasting for blood test?",
    "MRI brain scan", "CT abdomen scan", "Complete blood count"],
  // Pharmacy (25)
  ...["Is insulin available?", "What are pharmacy timings?", "Can I refill my prescription?",
    "Medicine availability", "Pharmacy location", "Paracetamol price", "Antibiotic available?",
    "Prescription medicines", "Pharmacy stock", "Medicine prices", "Generic medicines",
    "Pharmacy 24 hours?", "Diabetes medicines", "Blood pressure medicines", "Pain relief medicines",
    "Pharmacy contact", "Order medicines", "Medicine home delivery?", "Pharmacy department",
    "Insulin stock", "Medicine search", "OTC medicines", "Pharmacy billing", "Medicine brands",
    "Pharmacy near emergency"],
  // Insurance (30)
  ...["Do you accept Star Health?", "Which insurance companies are accepted?", "How do I claim insurance?",
    "Niva Bupa accepted?", "ICICI Lombard insurance", "HDFC ERGO accepted?", "Care Health insurance",
    "Aditya Birla insurance", "SBI Health insurance", "Bajaj Allianz accepted?", "ManipalCigna insurance",
    "ACKO health insurance", "Cashless insurance?", "Insurance claim documents", "Insurance desk contact",
    "Insurance plans accepted", "TPA insurance", "Insurance reimbursement", "Pre-authorization insurance",
    "Insurance for surgery", "Insurance for emergency", "Insurance OPD coverage", "Star Health plans",
    "Insurance claim process time", "Insurance email contact", "Corporate insurance", "Family floater insurance",
    "Senior citizen insurance", "Insurance verification", "Insurance card required?"],
  // Blood bank (25)
  ...["Is O negative available?", "Can I donate blood?", "What are donation timings?",
    "Blood group A positive availability", "B negative blood units", "AB positive stock", "O positive units",
    "Blood bank contact", "Blood bank location", "Emergency blood request", "Blood donation eligibility",
    "Blood bank hours", "Blood group availability", "Rare blood group", "Blood transfusion",
    "Blood bank extension", "Donate blood today", "Blood inventory", "Blood units available",
    "Blood bank phone", "Critical blood need", "Blood request process", "Platelet donation",
    "Blood bank Sunday", "Blood storage"],
  // Emergency (25)
  ...["Is emergency open 24 hours?", "How do I call an ambulance?", "Where is emergency entrance?",
    "Trauma center available?", "Emergency department phone", "Stroke unit emergency", "Cardiac emergency",
    "Poison control number", "ICU emergency", "NICU emergency", "Burn unit emergency",
    "Emergency procedure", "Emergency wait time", "Emergency triage", "Ambulance response time",
    "Emergency pharmacy", "Emergency doctor available", "Chest pain emergency", "Emergency admission",
    "Emergency contact", "24x7 services", "Emergency gate location", "Emergency services list",
    "Critical emergency", "Emergency helpline"],
  // Departments (20)
  ...["What departments are available?", "Where is Neurology?", "What services does Pediatrics provide?",
    "Who are the doctors in Dermatology?", "Cardiology department floor", "Orthopedics services",
    "Emergency department", "ICU department", "NICU department", "Radiology department",
    "Oncology department services", "Psychiatry department", "Dental department", "Gynecology department",
    "ENT department location", "General medicine department", "Urology department", "Nephrology department",
    "Pulmonology department", "Gastroenterology department"],
  // General/FAQ (20)
  ...["How do I register as patient?", "Patient registration process", "Medical records access",
    "Feedback submission", "Hospital rating", "Complaint process", "Health tips",
    "Hospital news", "Health camp", "NABH accreditation", "Hospital statistics",
    "Admin analytics", "How many doctors registered?", "Patients served count",
    "Hospital announcements", "Testimonials", "Health checkup package", "Vaccination available?",
    "COVID protocols", "Hospital policies"],
];

function buildQuestions() {
  const questions = [...QUESTION_TEMPLATES];
  while (questions.length < 300) {
    questions.push(QUESTION_TEMPLATES[questions.length % QUESTION_TEMPLATES.length]);
  }
  return questions.slice(0, 300);
}

async function run() {
  await connectDB();
  const user = await User.findOne({ email: "patient1@test.com" });
  const questions = buildQuestions();
  let passed = 0;
  let failed = 0;
  const failures = [];

  console.log(`\n[ai-test] Running ${questions.length} questions (no OpenAI required)...\n`);

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    try {
      const result = await askHospitalAgent(q, [], user);
      const bad = FORBIDDEN.some((p) => p.test(result.answer));
      const empty = !result.answer || result.answer.length < 20;

      if (bad || empty) {
        failed++;
        failures.push({ q, answer: result.answer?.slice(0, 80), reason: bad ? "forbidden phrase" : "empty" });
      } else {
        passed++;
      }
      if ((i + 1) % 50 === 0) console.log(`  ... ${i + 1}/${questions.length} tested`);
    } catch (err) {
      failed++;
      failures.push({ q, reason: err.message });
    }
  }

  console.log(`\n[ai-test] Results: ${passed} passed, ${failed} failed out of ${questions.length}`);
  if (failures.length) {
    console.log("\nFirst 5 failures:");
    failures.slice(0, 5).forEach((f) => console.log(`  Q: ${f.q}\n  Reason: ${f.reason}\n`));
  }

  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((e) => { console.error(e); process.exit(1); });
