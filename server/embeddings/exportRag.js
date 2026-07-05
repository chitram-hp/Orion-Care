/**
 * Export MongoDB data to RAG knowledge base JSON files.
 * Usage: node embeddings/exportRag.js
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Doctor from "../models/Doctor.js";
import Department from "../models/Department.js";
import HospitalInfo from "../models/HospitalInfo.js";
import FAQ from "../models/FAQ.js";
import LabTest from "../models/LabTest.js";
import Medicine from "../models/Medicine.js";
import Insurance from "../models/Insurance.js";
import EmergencyService from "../models/EmergencyService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "hospitalData");

function writeJson(name, docs) {
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(docs, null, 2));
  console.log(`  wrote ${name} (${docs.length} chunks)`);
}

await connectDB();

const hospital = await HospitalInfo.findOne();
const doctors = await Doctor.find({ isActive: true }).limit(100);
const departments = await Department.find({ isActive: true });
const faqs = await FAQ.find({ isActive: true }).limit(300);
const tests = await LabTest.find({ isActive: true });
const medicines = await Medicine.find({ isAvailable: true }).limit(100);
const insurance = await Insurance.find({ isActive: true });
const emergency = await EmergencyService.find();

const chunks = [];

if (hospital) {
  chunks.push({ id: "hospital-main", category: "hospital", text: `${hospital.name}. ${hospital.tagline}. Address: ${hospital.address}, ${hospital.city}. Phone: ${hospital.phone}. Emergency: ${hospital.emergencyPhone}. OPD: ${hospital.opdTimings}. Parking: ${hospital.parking}. ICU: ${hospital.icu}. Pharmacy 24/7. Facilities: ${hospital.facilities?.join(", ")}.` });
  chunks.push({ id: "hospital-facilities", category: "facilities", text: `Facilities: ${hospital.facilities?.join(", ")}. Accessibility: ${hospital.accessibility?.join(", ")}. Cafeteria: ${hospital.cafeteria}. WiFi: ${hospital.wifi}. ATM: ${hospital.atm}.` });
}

doctors.forEach((d, i) => {
  chunks.push({ id: `doctor-${i}`, category: "doctors", text: `Dr. ${d.name}, ${d.specialty}, ${d.department}. Experience: ${d.experienceYears} years. Languages: ${d.languages?.join(", ")}. Fee: ₹${d.consultationFee}. Available: ${d.availability}. Room ${d.roomNumber}.` });
});

departments.forEach((d, i) => {
  chunks.push({ id: `dept-${i}`, category: "departments", text: `${d.name} department. ${d.description}. Floor: ${d.floor}. Hours: ${d.workingHours}. Services: ${d.services?.join(", ")}.` });
});

faqs.forEach((f, i) => {
  chunks.push({ id: `faq-${i}`, category: "faqs", text: `Q: ${f.question} A: ${f.answer}` });
});

tests.forEach((t, i) => {
  chunks.push({ id: `lab-${i}`, category: "lab", text: `${t.name} (${t.code}): ₹${t.price}, ${t.duration}. ${t.description || ""}` });
});

medicines.slice(0, 50).forEach((m, i) => {
  chunks.push({ id: `med-${i}`, category: "pharmacy", text: `${m.name} (${m.genericName}): ₹${m.price}, stock: ${m.stock}. Rx: ${m.prescriptionRequired ? "required" : "not required"}.` });
});

insurance.forEach((ins, i) => {
  chunks.push({ id: `ins-${i}`, category: "insurance", text: `${ins.provider}. Plans: ${ins.plans?.join(", ")}. Claims: ${ins.claimProcess}. Documents: ${ins.requiredDocuments?.join(", ")}.` });
});

emergency.forEach((e, i) => {
  chunks.push({ id: `emg-${i}`, category: "emergency", text: `${e.name}: ${e.description}. Phone: ${e.phone}. Location: ${e.location}. 24/7: ${e.is24x7}. ${e.procedure || ""}` });
});

writeJson("platform-export.json", chunks);
console.log("[exportRag] Done. Run npm run ingest to embed.");
await mongoose.disconnect();
