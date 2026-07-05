const FIRST = ["Aarav", "Priya", "Rahul", "Ananya", "Vikram", "Sneha", "Arjun", "Kavya", "Rohan", "Meera", "Aditya", "Divya", "Karthik", "Lakshmi", "Sanjay", "Pooja", "Nikhil", "Shruti", "Deepak", "Nisha"];
const LAST = ["Sharma", "Patel", "Kumar", "Reddy", "Iyer", "Nair", "Singh", "Gupta", "Menon", "Rao", "Das", "Verma", "Joshi", "Pillai", "Chopra", "Mehta", "Banerjee", "Desai", "Malhotra", "Shetty"];
const SPECIALTIES = ["Cardiology", "Orthopedics", "Pediatrics", "Neurology", "Dermatology", "Gynecology", "Oncology", "Urology", "ENT", "Ophthalmology", "Psychiatry", "Gastroenterology", "Nephrology", "Pulmonology", "Endocrinology", "Rheumatology", "General Surgery", "Anesthesiology", "Radiology", "Pathology"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Marathi", "Gujarati"];
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickN(arr, n) {
  const copy = [...arr];
  const result = [];
  for (let i = 0; i < n && copy.length; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

export function randomName() {
  return `Dr. ${pick(FIRST)} ${pick(LAST)}`;
}

export function patientName() {
  return `${pick(FIRST)} ${pick(LAST)}`;
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomDate(startYear, endYear) {
  const y = randomInt(startYear, endYear);
  const m = randomInt(0, 11);
  const d = randomInt(1, 28);
  return new Date(y, m, d);
}

export function futureDate(daysAhead = 30) {
  const d = new Date();
  d.setDate(d.getDate() + randomInt(1, daysAhead));
  d.setHours(randomInt(9, 16), [0, 30][randomInt(0, 1)], 0, 0);
  return d;
}

export function generateDoctor(i, department) {
  const specialty = department || pick(SPECIALTIES);
  return {
    name: randomName(),
    specialty,
    specialization: specialty,
    department: specialty,
    qualification: `MD ${specialty}`,
    experienceYears: randomInt(3, 30),
    languages: pickN(LANGUAGES, randomInt(2, 4)),
    gender: pick(["male", "female"]),
    consultationFee: randomInt(300, 2500),
    roomNumber: `${randomInt(1, 5)}${randomInt(0, 9)}${randomInt(1, 9)}`,
    contact: `+91-9${randomInt(100000000, 999999999)}`,
    email: `dr.${pick(FIRST).toLowerCase()}.${pick(LAST).toLowerCase()}${i}@citycare.com`,
    availability: `${pick(DAYS)}-${pick(DAYS)}, ${randomInt(9, 11)}:00 AM - ${randomInt(4, 7)}:00 PM`,
    schedule: pickN(DAYS, 5).map((day) => ({
      day,
      startTime: "09:00",
      endTime: "17:00",
      maxPatients: randomInt(8, 15),
    })),
    isDepartmentHead: i % 20 === 0,
    isActive: true,
    bio: `Experienced ${specialty} specialist with ${randomInt(5, 25)} years of clinical practice.`,
  };
}

export function generatePatient(i) {
  const name = patientName();
  return {
    patientId: `PAT${String(i).padStart(5, "0")}`,
    name,
    email: `${name.toLowerCase().replace(" ", ".")}${i}@email.com`,
    phone: `+91-9${randomInt(100000000, 999999999)}`,
    dateOfBirth: randomDate(1950, 2010),
    gender: pick(["male", "female", "other"]),
    bloodGroup: pick(BLOOD_GROUPS),
    address: `${randomInt(1, 200)}, ${pick(["MG Road", "Brigade Road", "Park Street", "Anna Salai"])}, Bangalore`,
    allergies: pickN(["Penicillin", "Peanuts", "Dust", "Latex", "Aspirin"], randomInt(0, 2)),
    medicalHistory: pickN(["Hypertension", "Diabetes", "Asthma", "Thyroid", "Arthritis"], randomInt(0, 2)),
    emergencyContact: { name: patientName(), phone: `+91-9${randomInt(100000000, 999999999)}`, relation: pick(["Spouse", "Parent", "Sibling"]) },
    insurance: { provider: pick(["Star Health", "ICICI Lombard", "HDFC ERGO", "Max Bupa"]), policyNumber: `POL${randomInt(100000, 999999)}` },
    isActive: true,
  };
}

export const DEPARTMENT_NAMES = [
  "Cardiology", "Neurology", "Orthopedics", "ENT", "Dermatology", "General Medicine",
  "Emergency", "ICU", "NICU", "Pediatrics", "Radiology", "Oncology", "Psychiatry",
  "Dental", "Ophthalmology", "Pulmonology", "Nephrology", "Urology", "Gastroenterology", "Gynecology",
];

export const DEPARTMENTS = DEPARTMENT_NAMES.map((name, i) => ({
  name,
  description: `${name} department providing comprehensive diagnosis and treatment.`,
  floor: `${(i % 5) + 1}${pick(["st", "nd", "rd", "th"])} Floor`,
  location: `Block ${String.fromCharCode(65 + (i % 4))}`,
  workingHours: "Mon-Sat 8:00 AM - 8:00 PM",
  contactExtension: `${300 + i}`,
  contactPhone: `+91-80-5555-${String(300 + i).padStart(4, "0")}`,
  services: pickN(["Consultation", "Diagnostics", "Surgery", "Therapy", "Emergency Care", "Follow-up"], 3),
  isActive: true,
}));

export const LAB_TESTS = [
  { name: "Complete Blood Count", code: "CBC", category: "Hematology", price: 350, duration: "4 hours" },
  { name: "Lipid Profile", code: "LIPID", category: "Biochemistry", price: 600, duration: "6 hours" },
  { name: "Liver Function Test", code: "LFT", category: "Biochemistry", price: 550, duration: "6 hours" },
  { name: "Kidney Function Test", code: "KFT", category: "Biochemistry", price: 500, duration: "6 hours" },
  { name: "Thyroid Profile", code: "THY", category: "Endocrinology", price: 750, duration: "8 hours" },
  { name: "HbA1c", code: "HBA1C", category: "Diabetes", price: 450, duration: "4 hours" },
  { name: "Urine Routine", code: "URINE", category: "Pathology", price: 200, duration: "2 hours" },
  { name: "X-Ray Chest", code: "XRC", category: "Radiology", price: 400, duration: "1 hour" },
  { name: "MRI Brain", code: "MRI-B", category: "Radiology", price: 8500, duration: "24 hours" },
  { name: "CT Scan Abdomen", code: "CT-A", category: "Radiology", price: 5500, duration: "12 hours" },
  { name: "ECG", code: "ECG", category: "Cardiology", price: 300, duration: "30 min" },
  { name: "Echo Cardiography", code: "ECHO", category: "Cardiology", price: 2500, duration: "2 hours" },
  { name: "Vitamin D", code: "VITD", category: "Biochemistry", price: 1200, duration: "24 hours" },
  { name: "Vitamin B12", code: "VITB12", category: "Biochemistry", price: 900, duration: "24 hours" },
  { name: "PSA", code: "PSA", category: "Oncology", price: 800, duration: "24 hours" },
];

export const MEDICINES_BASE = [
  { name: "Paracetamol 500mg", genericName: "Acetaminophen", category: "Analgesic", price: 2, prescriptionRequired: false },
  { name: "Amoxicillin 500mg", genericName: "Amoxicillin", category: "Antibiotic", price: 15, prescriptionRequired: true },
  { name: "Metformin 500mg", genericName: "Metformin", category: "Antidiabetic", price: 5, prescriptionRequired: true },
  { name: "Atorvastatin 10mg", genericName: "Atorvastatin", category: "Statin", price: 12, prescriptionRequired: true },
  { name: "Insulin Glargine", genericName: "Insulin", category: "Antidiabetic", price: 650, prescriptionRequired: true },
  { name: "Omeprazole 20mg", genericName: "Omeprazole", category: "Antacid", price: 8, prescriptionRequired: false },
  { name: "Cetirizine 10mg", genericName: "Cetirizine", category: "Antihistamine", price: 3, prescriptionRequired: false },
  { name: "Amlodipine 5mg", genericName: "Amlodipine", category: "Antihypertensive", price: 6, prescriptionRequired: true },
];

export const INSURANCE_PROVIDERS = [
  { provider: "Star Health Insurance", plans: ["Family Floater", "Individual", "Senior Citizen", "Comprehensive"], claimProcess: "Submit claim form with bills within 30 days at insurance desk. Cashless available.", requiredDocuments: ["Policy copy", "ID proof", "Hospital bills", "Discharge summary"], contactEmail: "insurance@citycarehospital.com" },
  { provider: "Niva Bupa Health Insurance", plans: ["ReAssure", "Health Companion", "Pulse"], claimProcess: "Cashless via TPA desk or reimbursement within 15 days.", requiredDocuments: ["Claim form", "Bills", "Prescriptions", "Diagnostic reports"] },
  { provider: "ICICI Lombard", plans: ["Health AdvantEdge", "Complete Health", "Elevate"], claimProcess: "Cashless via TPA desk or reimbursement within 15 days.", requiredDocuments: ["Claim form", "Bills", "Prescriptions", "Diagnostic reports"] },
  { provider: "HDFC ERGO", plans: ["Optima Restore", "Energy Silver", "my:health Suraksha"], claimProcess: "Pre-authorization for planned admissions; emergency within 24 hours.", requiredDocuments: ["Policy document", "KYC", "Medical records"] },
  { provider: "Care Health Insurance", plans: ["Care Freedom", "Care Supreme"], claimProcess: "Online claim submission via portal or hospital desk.", requiredDocuments: ["Claim form", "Invoices", "Doctor certificate"] },
  { provider: "Aditya Birla Health Insurance", plans: ["Activ Health", "Activ Fit"], claimProcess: "Submit at insurance desk with pre-auth for planned care.", requiredDocuments: ["Policy", "ID", "Bills"] },
  { provider: "SBI Health Insurance", plans: ["Arogya Premier", "Arogya Plus"], claimProcess: "Cashless at network hospitals.", requiredDocuments: ["Policy", "ID", "Bills"] },
  { provider: "Bajaj Allianz", plans: ["Health Guard", "Health Care Supreme"], claimProcess: "TPA desk processing within 7 days.", requiredDocuments: ["Claim form", "Bills", "Reports"] },
  { provider: "ManipalCigna", plans: ["ProHealth", "Lifestyle Protection"], claimProcess: "Cashless and reimbursement both available.", requiredDocuments: ["Policy", "ID", "Discharge summary"] },
  { provider: "ACKO Health Insurance", plans: ["Platinum Health", "Standard Health"], claimProcess: "Digital claim via app or hospital desk.", requiredDocuments: ["Policy", "ID", "Bills"] },
  { provider: "Max Bupa", plans: ["ReAssure", "Health Companion"], claimProcess: "Online claim submission via portal or hospital desk.", requiredDocuments: ["Claim form", "Invoices", "Doctor certificate"] },
];
