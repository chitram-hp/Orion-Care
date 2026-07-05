import Patient from "../models/Patient.js";

/** Generate unique patient ID avoiding countDocuments race conditions */
export async function generatePatientId() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `PAT${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    const exists = await Patient.findOne({ patientId: candidate });
    if (!exists) return candidate;
  }
  return `PAT${Date.now()}`;
}
