/**
 * Predefined hospital dataset — used when MongoDB is unavailable.
 */
export const STATIC_HOSPITAL = {
  name: "City Care Hospital",
  tagline: "Compassionate Care, Advanced Medicine",
  address: "123 Healthcare Avenue, MG Road, Bangalore, Karnataka 560001",
  phone: "+91-73971-14399",
  emergencyPhone: "+91-80-5555-0199",
  ambulancePhone: "+91-80-5555-0200",
  email: "chitramuthuvinayagam@gmail.com",
  insuranceEmail: "chitramuthuvinayagam@gmail.com",
  opdTimings: "Monday–Saturday: 8:00 AM – 8:00 PM | Sunday: 9:00 AM – 1:00 PM",
  visitingHours: "11:00 AM – 1:00 PM, 4:00 PM – 7:00 PM",
  emergencyTimings: "24/7",
  parking: "500+ parking slots. First 2 hours free for patients.",
  pharmacy: "Ground Floor, near main lobby. Open 24/7.",
  bloodBank: "Ground Floor, Block B. Mon–Sat 9:00 AM – 5:00 PM. Ext: 220",
  icu: "3rd Floor, Block A. 50 beds. 24/7 intensivist coverage.",
  facilities: ["ICU", "NICU", "Trauma Center", "Blood Bank", "Pharmacy", "Laboratory", "Radiology", "MRI", "CT Scan", "Cafeteria", "ATM", "WiFi", "Parking"],
  departments: [
    "Cardiology", "Neurology", "Orthopedics", "ENT", "Dermatology", "General Medicine",
    "Emergency", "ICU", "NICU", "Pediatrics", "Radiology", "Oncology", "Psychiatry",
    "Dental", "Ophthalmology", "Pulmonology", "Nephrology", "Urology", "Gastroenterology", "Gynecology",
  ],
  insuranceProviders: [
    "Star Health", "Niva Bupa", "ICICI Lombard", "HDFC ERGO", "Care Health",
    "Aditya Birla", "SBI Health", "Bajaj Allianz", "ManipalCigna", "ACKO",
  ],
  bloodStock: {
    "A+": 32, "A-": 18, "B+": 28, "B-": 15, "AB+": 12, "AB-": 8, "O+": 45, "O-": 22,
  },
  labTests: [
    { name: "Complete Blood Count (CBC)", price: 350, duration: "4 hours", preparation: "No special preparation" },
    { name: "MRI Brain", price: 8500, duration: "24 hours", preparation: "Remove metal objects" },
    { name: "CT Scan", price: 5500, duration: "12 hours", preparation: "Fasting 4 hours" },
    { name: "ECG", price: 300, duration: "30 min", preparation: "None" },
    { name: "Lipid Profile", price: 600, duration: "6 hours", preparation: "Fasting 10-12 hours" },
    { name: "Thyroid Profile", price: 750, duration: "8 hours", preparation: "None" },
    { name: "Blood Sugar", price: 120, duration: "2 hours", preparation: "Fasting preferred" },
    { name: "Vitamin D", price: 1200, duration: "24 hours", preparation: "None" },
  ],
  faqs: [
    { q: "What are the OPD timings?", a: "Monday–Saturday 8 AM – 8 PM. Sunday 9 AM – 1 PM." },
    { q: "How do I book an appointment?", a: "Online via Appointments page, call 7397114399, or visit reception." },
    { q: "Do you accept Star Health?", a: "Yes. Star Health and 40+ insurers accepted. Visit insurance desk with card and ID." },
    { q: "Is emergency open 24 hours?", a: "Yes. Emergency Department at Ground Floor, Gate 2." },
  ],
};
