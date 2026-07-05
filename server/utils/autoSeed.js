/**
 * autoSeedDemoUsers — runs on every server start.
 * Creates demo users if they don't exist.
 * If they exist but with wrong password, UPDATES the password.
 * Never deletes real data.
 */
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import Patient from "../models/Patient.js";
import { ROLES } from "../config/roles.js";

const DEMO_USERS = [
  { name: "Admin User",         email: "admin@orioncare.com",      password: "Admin@123",       role: ROLES.ADMINISTRATOR },
  { name: "Dr. Arjun Sharma",   email: "doctor@orioncare.com",     password: "Doctor@123",      role: ROLES.DOCTOR },
  { name: "Reception Desk",     email: "reception@orioncare.com",  password: "Reception@123",   role: ROLES.RECEPTIONIST },
  { name: "Lab Manager",        email: "lab@orioncare.com",        password: "Lab@123",         role: ROLES.LABORATORY_STAFF },
  { name: "Pharmacy Head",      email: "pharmacy@orioncare.com",   password: "Pharmacy@123",    role: ROLES.PHARMACIST },
  { name: "Demo Patient",       email: "patient@orioncare.com",    password: "Patient@123",     role: ROLES.PATIENT },
  /* legacy aliases kept so old docs/appointments still work */
  { name: "Admin (Legacy)",     email: "admin@citycare.com",       password: "admin123",        role: ROLES.ADMINISTRATOR },
  { name: "Reception (Legacy)", email: "reception@citycare.com",   password: "reception123",    role: ROLES.RECEPTIONIST },
  { name: "Patient (Legacy)",   email: "patient1@test.com",        password: "patient123",      role: ROLES.PATIENT },
];

export async function autoSeedDemoUsers() {
  if (mongoose.connection.readyState !== 1) {
    console.warn("[autoSeed] DB not ready — skipping");
    return;
  }

  let created = 0, updated = 0;

  for (const demo of DEMO_USERS) {
    try {
      // Check if exists (include password field)
      const existing = await User.findOne({ email: demo.email }).select("+password").lean();

      if (!existing) {
        // Create fresh — pre-save hook will hash the password
        const user = new User({
          name:        demo.name,
          email:       demo.email,
          password:    demo.password,   // will be hashed by pre-save hook
          role:        demo.role,
          isActive:    true,
          emailVerified: true,
        });
        await user.save();

        // Patient profile for patient-role accounts
        if (demo.role === ROLES.PATIENT) {
          try {
            const { generatePatientId } = await import("./patientId.js");
            const patientId = await generatePatientId();
            const Patient_ = (await import("../models/Patient.js")).default;
            const patient = await Patient_.create({ user: user._id, name: user.name, email: user.email, patientId });
            await User.findByIdAndUpdate(user._id, { patientProfile: patient._id });
          } catch { /* optional — skip if Patient model issue */ }
        }

        created++;
        console.log(`[autoSeed] ✓ Created: ${demo.email} (${demo.role})`);
      } else {
        // Verify password is correct — if not, update it
        const pwOk = existing.password ? await bcrypt.compare(demo.password, existing.password) : false;
        if (!pwOk) {
          const hashed = await bcrypt.hash(demo.password, 10);
          await User.findByIdAndUpdate(existing._id, {
            password:  hashed,
            role:      demo.role,
            isActive:  true,
            emailVerified: true,
          });
          updated++;
          console.log(`[autoSeed] ↻ Updated password: ${demo.email}`);
        }
      }
    } catch (err) {
      if (!err.message?.includes("duplicate") && !err.message?.includes("E11000")) {
        console.warn(`[autoSeed] Warning for ${demo.email}:`, err.message);
      }
    }
  }

  const total = created + updated;
  if (total > 0) {
    console.log(`[autoSeed] ✓ Done — ${created} created, ${updated} password(s) updated`);
  } else {
    console.log("[autoSeed] ✓ All demo users verified OK");
  }
}
