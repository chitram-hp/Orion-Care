import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Department from "../models/Department.js";
import Medicine from "../models/Medicine.js";
import FAQ from "../models/FAQ.js";
import Appointment from "../models/Appointment.js";
import LabTest from "../models/LabTest.js";
import Insurance from "../models/Insurance.js";
import HospitalInfo from "../models/HospitalInfo.js";
import BloodStock from "../models/BloodStock.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { normalizeRole, ROLES } from "../config/roles.js";

function buildDoctorFilter(q, params) {
  const regex = { $regex: q, $options: "i" };
  const filter = { isActive: true, $or: [{ name: regex }, { specialty: regex }, { department: regex }, { languages: regex }] };
  if (params.department) filter.department = new RegExp(params.department, "i");
  if (params.specialty) filter.specialty = new RegExp(params.specialty, "i");
  if (params.gender) filter.gender = params.gender;
  if (params.language) filter.languages = new RegExp(params.language, "i");
  if (params.minExperience) filter.experienceYears = { $gte: Number(params.minExperience) };
  if (params.maxFee) filter.consultationFee = { $lte: Number(params.maxFee) };
  return filter;
}

export const globalSearch = asyncHandler(async (req, res) => {
  const q = req.query.q?.trim();
  if (!q || q.length < 2) {
    return res.json({
      query: q, doctors: [], patients: [], departments: [], medicines: [],
      faqs: [], appointments: [], labTests: [], insurance: [], bloodStock: [], hospital: null,
    });
  }

  const regex = { $regex: q, $options: "i" };
  const role = normalizeRole(req.user?.role);
  const isStaff = [ROLES.RECEPTIONIST, ROLES.NURSE, ROLES.DOCTOR, ROLES.LABORATORY_STAFF, ROLES.PHARMACIST, ROLES.ADMINISTRATOR].includes(role);

  const doctorFilter = buildDoctorFilter(q, req.query);
  const sort = req.query.sort === "fee" ? { consultationFee: 1 } : { name: 1 };

  const [doctors, departments, medicines, faqs, labTests, insurance, hospital, bloodStock] = await Promise.all([
    Doctor.find(doctorFilter).sort(sort).limit(12).select("name specialty department consultationFee experienceYears languages gender"),
    Department.find({ $or: [{ name: regex }, { description: regex }], isActive: true }).limit(10).select("name floor description"),
    Medicine.find({ $or: [{ name: regex }, { genericName: regex }, { category: regex }], isAvailable: true }).limit(10).select("name price stock prescriptionRequired"),
    FAQ.find({ $or: [{ question: regex }, { answer: regex }], isActive: true }).limit(8).select("question category"),
    LabTest.find({ $or: [{ name: regex }, { category: regex }, { code: regex }], isActive: true }).limit(10).select("name price category duration"),
    Insurance.find({ $or: [{ provider: regex }, { coverageDetails: regex }], isActive: true }).limit(8).select("provider plans coverageDetails contactEmail"),
    HospitalInfo.findOne().select("name opdTimings phone emergencyPhone email website address city"),
    BloodStock.find({ bloodGroup: regex }).limit(8).select("bloodGroup units"),
  ]);

  let patients = [];
  if (isStaff) {
    patients = await Patient.find({ $or: [{ name: regex }, { patientId: regex }, { email: regex }], isActive: true })
      .limit(10).select("name patientId bloodGroup");
  }

  let appointments = [];
  if (req.user) {
    appointments = await Appointment.find({
      user: req.user._id,
      $or: [{ reason: regex }, { department: regex }],
    }).populate("doctor", "name specialty").limit(5);
  }

  // Deduplicate by grouping type — score doctors higher when name exact match
  const rankedDoctors = doctors.sort((a, b) => {
    const aExact = a.name.toLowerCase().includes(q.toLowerCase()) ? 1 : 0;
    const bExact = b.name.toLowerCase().includes(q.toLowerCase()) ? 1 : 0;
    return bExact - aExact;
  });

  res.json({
    query: q,
    doctors: rankedDoctors,
    patients,
    departments,
    medicines,
    faqs,
    appointments,
    labTests,
    insurance,
    bloodStock,
    hospital,
    totalResults:
      rankedDoctors.length + departments.length + medicines.length + faqs.length +
      labTests.length + insurance.length + bloodStock.length + patients.length + appointments.length,
  });
});
