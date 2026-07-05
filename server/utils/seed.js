/**
 * Comprehensive seed script for Hospital Platform
 * Usage: node utils/seed.js [--full]
 * Generates: 100 doctors, 500 patients, 20 departments, 300 FAQs, 100 medicines,
 * 500 appointments, 50 lab tests, 20 insurance, 100 feedback, hospital info, etc.
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { ROLES } from "../config/roles.js";

import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Department from "../models/Department.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import FAQ from "../models/FAQ.js";
import Medicine from "../models/Medicine.js";
import LabTest from "../models/LabTest.js";
import LabOrder from "../models/LabOrder.js";
import Insurance from "../models/Insurance.js";
import Feedback from "../models/Feedback.js";
import HospitalInfo from "../models/HospitalInfo.js";
import BloodStock from "../models/BloodStock.js";
import EmergencyService from "../models/EmergencyService.js";
import Announcement from "../models/Announcement.js";
import News from "../models/News.js";
import HealthTip from "../models/HealthTip.js";
import Testimonial from "../models/Testimonial.js";

import {
  generateDoctor, generatePatient, DEPARTMENTS, LAB_TESTS, MEDICINES_BASE,
  INSURANCE_PROVIDERS, pick, pickN, randomInt, futureDate, BLOOD_GROUPS,
} from "./generators.js";
import { ensureDemoUsers } from "./demoUsers.js";

const FAQ_TEMPLATES = [
  { q: "What are the OPD timings?", a: "Monday-Saturday 8:00 AM - 8:00 PM. Sunday 9:00 AM - 1:00 PM.", cat: "timings" },
  { q: "How do I book an appointment?", a: "Book online via Appointments page, call 7397114399, or visit reception.", cat: "appointments" },
  { q: "Is emergency open 24 hours?", a: "Yes, Emergency Department is open 24/7 at Ground Floor, Gate 2.", cat: "emergency" },
  { q: "Do you accept Star Health insurance?", a: "Yes, Star Health and 19+ other insurers are accepted.", cat: "insurance" },
  { q: "Where is the pharmacy?", a: "Ground Floor, near main lobby. Open 24/7.", cat: "pharmacy" },
  { q: "Is parking available?", a: "Yes, 500+ parking slots. First 2 hours free for patients.", cat: "facilities" },
  { q: "Where is the blood bank?", a: "Ground Floor, Block B. Open Mon-Sat 9 AM - 5 PM.", cat: "blood_bank" },
  { q: "How long for lab reports?", a: "Routine tests: 4-8 hours. Specialized tests: 24-48 hours.", cat: "lab" },
  { q: "Do you have wheelchair access?", a: "Yes, full wheelchair accessibility with ramps and elevators.", cat: "accessibility" },
  { q: "Is teleconsultation available?", a: "Yes, book teleconsultation when scheduling appointments.", cat: "appointments" },
];

async function seed() {
  await connectDB();
  console.log("[seed] Clearing existing data...");
  await Promise.all([
    User.deleteMany({}), Doctor.deleteMany({}), Department.deleteMany({}),
    Patient.deleteMany({}), Appointment.deleteMany({}), FAQ.deleteMany({}),
    Medicine.deleteMany({}), LabTest.deleteMany({}), LabOrder.deleteMany({}),
    Insurance.deleteMany({}), Feedback.deleteMany({}), HospitalInfo.deleteMany({}),
    BloodStock.deleteMany({}), EmergencyService.deleteMany({}),
    Announcement.deleteMany({}), News.deleteMany({}), HealthTip.deleteMany({}),
    Testimonial.deleteMany({}),
  ]);

  console.log("[seed] Creating hospital info...");
  await HospitalInfo.create({
    name: "City Care Hospital",
    tagline: "Compassionate Care, Advanced Medicine",
    history: "Founded in 1985, City Care Hospital has served over 2 million patients across Karnataka.",
    vision: "To be the most trusted healthcare provider in South India.",
    mission: "Deliver accessible, affordable, and world-class healthcare to every patient.",
    address: "123 Healthcare Avenue, MG Road",
    city: "Bangalore", state: "Karnataka", pincode: "560001",
    phone: "+91-73971-14399", emergencyPhone: "+91-80-5555-0199", ambulancePhone: "+91-80-5555-0200",
    email: "chitramuthuvinayagam@gmail.com", website: "www.orioncare.health",
    opdTimings: "Mon-Sat 8:00 AM - 8:00 PM, Sun 9:00 AM - 1:00 PM",
    visitingHours: "11:00 AM - 1:00 PM, 4:00 PM - 7:00 PM",
    emergencyTimings: "24/7",
    facilities: ["ICU", "NICU", "Trauma Center", "Blood Bank", "Pharmacy", "Laboratory", "Radiology", "Cafeteria", "ATM", "WiFi", "Parking"],
    infrastructure: ["500 beds", "15 Operation Theatres", "3 Cath Labs", "MRI & CT Scan", "Dialysis Unit"],
    branches: [
      { name: "City Care Whitefield", address: "ITPL Main Road, Whitefield", phone: "+91-80-5555-0201" },
      { name: "City Care Jayanagar", address: "4th Block, Jayanagar", phone: "+91-80-5555-0202" },
    ],
    awards: ["NABH Accredited 2024", "Best Multi-Specialty Hospital Karnataka 2023", "Green Hospital Award 2022"],
    emergencyServices: ["24/7 Emergency", "Trauma Team", "Ambulance", "Poison Control"],
    accessibility: ["Wheelchair ramps", "Elevators", "Braille signage", "Hearing assistance"],
    parking: "500+ slots, 2 hours free for patients, valet available",
    cafeteria: "Ground Floor, 7 AM - 9 PM, vegetarian and diabetic-friendly options",
    wifi: "Free WiFi in all patient areas",
    atm: "HDFC and SBI ATMs at main lobby",
    bloodBank: "Ground Floor Block B, Mon-Sat 9 AM - 5 PM",
    icu: "3rd Floor Block A, 50 beds, 24/7 intensivist coverage",
    nicu: "3rd Floor Block A, 20 beds",
    traumaCenter: "Ground Floor Gate 2, Level 1 Trauma Center",
    statistics: { beds: 500, doctors: 100, departments: 20, patientsServed: 2000000 },
  });

  console.log("[seed] Creating departments...");
  const departments = await Department.insertMany(DEPARTMENTS.slice(0, 20));

  console.log("[seed] Creating 100 doctors...");
  const doctors = [];
  for (let i = 1; i <= 100; i++) {
    const dept = pick(departments).name;
    doctors.push(generateDoctor(i, dept));
  }
  const insertedDoctors = await Doctor.insertMany(doctors);

  for (const dept of departments) {
    const head = insertedDoctors.find((d) => d.department === dept.name && d.isDepartmentHead)
      || insertedDoctors.find((d) => d.department === dept.name);
    if (head) await Department.findByIdAndUpdate(dept._id, { headDoctor: head._id });
  }

  console.log("[seed] Creating Orion Care demo accounts...");
  await ensureDemoUsers({ verbose: true });

  console.log("[seed] Creating 500 patients...");
  const patients = [];
  for (let i = 1; i <= 500; i++) patients.push(generatePatient(i));
  const insertedPatients = await Patient.insertMany(patients);

  const patientUsers = [];
  for (let i = 1; i <= 10; i++) {
    patientUsers.push(await User.create({
      name: insertedPatients[i - 1].name,
      email: `patient${i}@test.com`,
      password: "patient123",
      role: ROLES.PATIENT,
      patientProfile: insertedPatients[i - 1]._id,
    }));
  }

  console.log("[seed] Creating 1000 appointments...");
  const statuses = ["pending", "approved", "completed", "cancelled", "rejected"];
  const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00", "16:00"];
  const appointments = [];
  for (let i = 0; i < 1000; i++) {
    const doctor = pick(insertedDoctors);
    const patient = pick(insertedPatients);
    const user = pick(patientUsers);
    appointments.push({
      user: user._id,
      patient: patient._id,
      doctor: doctor._id,
      department: doctor.department,
      date: futureDate(60),
      slotTime: pick(slots),
      reason: pick(["Routine checkup", "Follow-up", "Consultation", "Pain management", "Annual physical"]),
      status: pick(statuses),
      consultationType: pick(["in-person", "teleconsultation"]),
    });
  }
  await Appointment.insertMany(appointments);

  console.log("[seed] Creating 500 FAQs...");
  const faqs = [];
  for (let i = 0; i < 500; i++) {
    const t = pick(FAQ_TEMPLATES);
    faqs.push({
      question: i < FAQ_TEMPLATES.length ? t.q : `${t.q.replace("?", "")} (${i})?`,
      answer: t.a,
      category: t.cat,
      priority: randomInt(0, 10),
      isActive: true,
    });
  }
  await FAQ.insertMany(faqs);

  console.log("[seed] Creating medicines and lab tests...");
  const medicines = [];
  for (let i = 0; i < 500; i++) {
    const base = pick(MEDICINES_BASE);
    medicines.push({ ...base, name: `${base.name} #${i + 1}`, stock: randomInt(0, 500), isAvailable: true, manufacturer: pick(["Cipla", "Sun Pharma", "Dr. Reddy's", "Abbott"]) });
  }
  await Medicine.insertMany(medicines);

  const labTests = [];
  for (let i = 0; i < 50; i++) {
    const base = pick(LAB_TESTS);
    labTests.push({ ...base, code: `${base.code}-${i}`, description: `${base.name} diagnostic test`, preparation: "Fasting may be required. Consult lab.", isActive: true });
  }
  const insertedTests = await LabTest.insertMany(labTests);

  console.log("[seed] Creating insurance, blood bank, emergency...");
  await Insurance.insertMany(INSURANCE_PROVIDERS);
  for (let i = 0; i < 39; i++) {
    const names = ["Reliance Health", "Tata AIG", "Royal Sundaram", "Future Generali", "Liberty Health", "Oriental Insurance", "New India Assurance", "United India", "National Insurance"];
    const extra = { provider: `${pick(names)} ${i + 1}`, plans: ["Basic", "Premium", "Family"], claimProcess: "Submit at insurance desk with policy and bills.", requiredDocuments: ["Policy", "ID", "Bills"], isActive: true };
    await Insurance.create(extra);
  }

  for (const bg of BLOOD_GROUPS) {
    await BloodStock.create({ bloodGroup: bg, units: randomInt(5, 50), donationTimings: "Mon-Sat 9 AM - 5 PM", contactExtension: "220" });
  }

  await EmergencyService.insertMany([
    { name: "Emergency Department", description: "24/7 emergency care", phone: "+91-80-5555-0199", location: "Ground Floor Gate 2", is24x7: true, procedure: "Walk in or call ambulance. Triage within 5 minutes." },
    { name: "Ambulance Service", description: "City-wide ambulance", phone: "+91-80-5555-0200", location: "Ambulance Bay", is24x7: true },
    { name: "Trauma Center", description: "Level 1 trauma", phone: "+91-80-5555-0199", location: "Ground Floor", is24x7: true, department: "Emergency" },
    { name: "Poison Control", description: "Toxicology support", phone: "+91-80-5555-0198", is24x7: true },
    { name: "ICU Emergency", description: "Critical care emergency", phone: "+91-80-5555-0199", location: "3rd Floor Block A", is24x7: true },
    { name: "NICU Emergency", description: "Neonatal emergency", phone: "+91-80-5555-0197", location: "3rd Floor", is24x7: true },
    { name: "Stroke Unit", description: "24/7 stroke care", phone: "+91-80-5555-0199", is24x7: true, department: "Neurology" },
    { name: "Cardiac Emergency", description: "Heart attack response", phone: "+91-80-5555-0199", is24x7: true, department: "Cardiology" },
    { name: "Burn Unit", description: "Burn injury emergency", phone: "+91-80-5555-0196", is24x7: true },
    { name: "Emergency Pharmacy", description: "24/7 emergency medicines", phone: "+91-80-5555-0101", location: "Ground Floor", is24x7: true },
  ]);

  console.log("[seed] Creating feedback, announcements, news...");
  const feedbackTypes = ["rating", "review", "complaint", "suggestion"];
  const feedbacks = [];
  for (let i = 0; i < 100; i++) {
    feedbacks.push({
      name: pick(["Anonymous", `Patient ${i}`]),
      type: pick(feedbackTypes),
      rating: randomInt(1, 5),
      comment: pick(["Excellent care!", "Long wait times.", "Very professional staff.", "Clean facilities.", "Could improve billing process."]),
      department: pick(departments).name,
      status: pick(["new", "reviewed", "resolved"]),
    });
  }
  await Feedback.insertMany(feedbacks);

  await Announcement.insertMany([
    { title: "Free Health Camp - March 15", content: "Free cardiac screening camp in main auditorium.", type: "info", isActive: true },
    { title: "New MRI Facility", content: "3T MRI now operational in Radiology Block.", type: "info", isActive: true },
    { title: "Flu Vaccination Drive", content: "Get your flu shot at OPD counter.", type: "warning", isActive: true },
  ]);

  await News.insertMany([
    { title: "City Care receives NABH accreditation", content: "We are proud to announce NABH re-accreditation for 2024.", summary: "NABH accreditation renewed", category: "Awards" },
    { title: "New Cardiac Cath Lab inaugurated", content: "State-of-the-art cath lab now serving patients.", category: "Infrastructure" },
  ]);

  await HealthTip.insertMany([
    { title: "Stay Hydrated", content: "Drink 8 glasses of water daily, especially in summer.", category: "Wellness" },
    { title: "Regular Exercise", content: "30 minutes of moderate exercise 5 days a week reduces heart disease risk.", category: "Fitness" },
    { title: "Annual Checkup", content: "Schedule an annual health checkup after age 40.", category: "Prevention" },
  ]);

  await Testimonial.insertMany([
    { name: "Rajesh K.", role: "Patient", content: "The cardiac team saved my life. Forever grateful.", rating: 5, isFeatured: true },
    { name: "Sunita M.", role: "Patient", content: "Best maternity care in the city.", rating: 5, isFeatured: true },
    { name: "Arun P.", role: "Patient", content: "Quick emergency response when my father had a stroke.", rating: 5, isFeatured: true },
  ]);

  console.log("[seed] Creating lab orders...");
  for (let i = 0; i < 50; i++) {
    const tests = pickN(insertedTests, randomInt(1, 3));
    await LabOrder.create({
      patient: pick(insertedPatients)._id,
      user: pick(patientUsers)._id,
      tests: tests.map((t) => t._id),
      testNames: tests.map((t) => t.name),
      totalPrice: tests.reduce((s, t) => s + t.price, 0),
      status: pick(["pending", "in-progress", "completed"]),
    });
  }

  console.log("\n[seed] ✅ Complete!");
  console.log("Demo login — admin@orioncare.com / Admin@123");
  console.log("Demo login — patient@orioncare.com / Patient@123");
  console.log("Legacy test patient: patient1@test.com / patient123");
  console.log(`Doctors: ${insertedDoctors.length}, Patients: ${insertedPatients.length}, FAQs: 500, Appointments: 1000, Medicines: 500`);
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
