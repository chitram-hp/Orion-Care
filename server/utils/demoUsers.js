/**
 * Orion Care demo accounts — created on seed and at server startup if missing.
 */
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { ROLES, ROLE_PERMISSIONS } from "../config/roles.js";
import { generatePatientId } from "./patientId.js";

export const DEMO_ACCOUNTS = [
  {
    email: "admin@orioncare.com",
    password: "Admin@123",
    name: "Orion Administrator",
    role: ROLES.ADMINISTRATOR,
    department: "Administration",
    phone: "+91-9000000001",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=OrionAdmin&backgroundColor=6366f1",
  },
  {
    email: "doctor@orioncare.com",
    password: "Doctor@123",
    name: "Dr. Ravi Kumar",
    role: ROLES.DOCTOR,
    department: "Cardiology",
    phone: "+91-9000000002",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=DrRavi&backgroundColor=8b5cf6",
    doctorMeta: {
      specialty: "Cardiology",
      specialization: "Interventional Cardiology",
      qualification: "MD, DM (Cardiology)",
      experienceYears: 18,
      languages: ["English", "Hindi", "Tamil"],
      gender: "male",
      consultationFee: 1200,
      roomNumber: "301-A",
    },
  },
  {
    email: "reception@orioncare.com",
    password: "Reception@123",
    name: "Priya Reception",
    role: ROLES.RECEPTIONIST,
    department: "Front Desk",
    phone: "+91-9000000003",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=PriyaReception&backgroundColor=f59e0b",
  },
  {
    email: "lab@orioncare.com",
    password: "Lab@123",
    name: "Arjun Lab Tech",
    role: ROLES.LABORATORY_STAFF,
    department: "Laboratory",
    phone: "+91-9000000004",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=ArjunLab&backgroundColor=10b981",
  },
  {
    email: "pharmacy@orioncare.com",
    password: "Pharmacy@123",
    name: "Meera Pharmacist",
    role: ROLES.PHARMACIST,
    department: "Pharmacy",
    phone: "+91-9000000005",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=MeeraPharmacy&backgroundColor=ec4899",
  },
  {
    email: "patient@orioncare.com",
    password: "Patient@123",
    name: "Demo Patient",
    role: ROLES.PATIENT,
    department: "Outpatient",
    phone: "+91-9000000006",
    profilePhoto: "https://api.dicebear.com/7.x/notionists/svg?seed=DemoPatient&backgroundColor=0ea5e9",
  },
];

async function linkDoctorProfile(user, demo) {
  if (user.doctorProfile) return;
  let doctor = await Doctor.findOne({ email: demo.email });
  if (!doctor) {
    doctor = await Doctor.create({
      name: demo.name,
      email: demo.email,
      department: demo.department,
      specialty: demo.doctorMeta?.specialty || demo.department,
      specialization: demo.doctorMeta?.specialization,
      qualification: demo.doctorMeta?.qualification,
      experienceYears: demo.doctorMeta?.experienceYears ?? 10,
      languages: demo.doctorMeta?.languages || ["English", "Hindi"],
      gender: demo.doctorMeta?.gender || "male",
      consultationFee: demo.doctorMeta?.consultationFee ?? 800,
      roomNumber: demo.doctorMeta?.roomNumber || "201",
      availability: "Mon-Sat, 9:00 AM - 5:00 PM",
      schedule: [
        { day: "Monday", startTime: "09:00", endTime: "17:00", maxPatients: 12 },
        { day: "Tuesday", startTime: "09:00", endTime: "17:00", maxPatients: 12 },
        { day: "Wednesday", startTime: "09:00", endTime: "17:00", maxPatients: 12 },
        { day: "Thursday", startTime: "09:00", endTime: "17:00", maxPatients: 12 },
        { day: "Friday", startTime: "09:00", endTime: "17:00", maxPatients: 12 },
        { day: "Saturday", startTime: "09:00", endTime: "13:00", maxPatients: 8 },
      ],
      isActive: true,
      photoUrl: demo.profilePhoto,
    });
  }
  user.doctorProfile = doctor._id;
  await user.save();
}

async function linkPatientProfile(user, demo) {
  if (user.patientProfile) return;
  const patient = await Patient.create({
    user: user._id,
    name: demo.name,
    email: demo.email,
    phone: demo.phone,
    patientId: await generatePatientId(),
    bloodGroup: "O+",
    isActive: true,
  });
  user.patientProfile = patient._id;
  await user.save();
}

/**
 * Insert demo users if they do not exist; sync profile metadata on existing accounts.
 */
export async function ensureDemoUsers({ verbose = false } = {}) {
  let created = 0;
  let existing = 0;

  for (const demo of DEMO_ACCOUNTS) {
    const email = demo.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: demo.name,
        email,
        password: demo.password,
        role: demo.role,
        department: demo.department,
        phone: demo.phone,
        profilePhoto: demo.profilePhoto,
        emailVerified: true,
        isActive: true,
      });
      created++;
      if (verbose) console.log(`[demo] Created ${demo.role}: ${email}`);
    } else {
      user.name = demo.name;
      user.department = demo.department;
      user.profilePhoto = demo.profilePhoto;
      user.emailVerified = true;
      user.isActive = true;
      if (!user.phone) user.phone = demo.phone;
      await user.save();
      existing++;
      if (verbose) console.log(`[demo] Updated ${demo.role}: ${email}`);
    }

    if (demo.role === ROLES.DOCTOR) await linkDoctorProfile(user, demo);
    if (demo.role === ROLES.PATIENT) await linkPatientProfile(user, demo);
  }

  if (verbose) {
    console.log(`[demo] Demo accounts ready — ${created} created, ${existing} already existed`);
    DEMO_ACCOUNTS.forEach((d) => console.log(`  · ${d.email} / ${d.password}`));
  }

  return { created, existing, total: DEMO_ACCOUNTS.length };
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.GUEST] || [];
}
