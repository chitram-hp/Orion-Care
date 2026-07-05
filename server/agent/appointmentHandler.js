/**
 * Multi-turn appointment booking/cancellation with conversation memory.
 */
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import {
  extractSpecialty,
  extractDoctorName,
  parseRelativeDate,
} from "./intentDetector.js";
import {
  extractSlotIndex,
  isContextualCancel,
  isSlotSelection,
  mergeSessionState,
} from "./conversationState.js";
import { createNotification } from "../utils/notifications.js";
import { generatePatientId } from "../utils/patientId.js";
import {
  parseAppointmentDate,
  getAvailableSlots,
  isSlotAvailable,
  extractSlotFromText,
} from "../utils/appointmentSlots.js";

function parseDateFromQuestion(question, sessionState) {
  const rel = parseRelativeDate(question);
  if (rel) return parseAppointmentDate(rel.toISOString().slice(0, 10));
  if (sessionState?.pendingBooking?.date) {
    return parseAppointmentDate(sessionState.pendingBooking.date);
  }
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return parseAppointmentDate(d.toISOString().slice(0, 10));
}

async function findDoctor(question, sessionState) {
  // 1. Pending booking takes priority (multi-turn slot selection)
  if (sessionState?.pendingBooking?.doctorId) {
    const pending = await Doctor.findById(sessionState.pendingBooking.doctorId);
    if (pending?.isActive) return pending;
  }

  // 2. Explicit doctor name in the question
  const name = extractDoctorName(question);
  if (name) {
    const doctor = await Doctor.findOne({ name: new RegExp(name.replace(/\./g, "\\."), "i"), isActive: true });
    if (doctor) return doctor;
  }

  // 3. Specialty in the question
  const specialty = extractSpecialty(question);
  if (specialty) {
    const doctors = await Doctor.find({
      isActive: true,
      $or: [{ specialty: new RegExp(specialty, "i") }, { department: new RegExp(specialty, "i") }],
    }).sort({ experienceYears: -1 }).limit(10).lean();

    if (doctors.length === 1) {
      return doctors[0];
    } else if (doctors.length > 1) {
      return { multipleMatches: true, doctors };
    }
  }

  // 4. Fallback to last doctor in session state if no doctor name or specialty is in query
  if (sessionState?.lastDoctorId) {
    const last = await Doctor.findById(sessionState.lastDoctorId);
    if (last?.isActive) return last;
  }

  return null;
}

async function ensurePatient(user) {
  let patient = await Patient.findOne({ user: user._id });
  if (!patient) {
    patient = await Patient.create({
      user: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      patientId: await generatePatientId(),
    });
  }
  return patient;
}

async function bookSlot({ doctor, date, slotTime, user, question, log }) {
  const free = await isSlotAvailable(doctor._id, date, slotTime, doctor);
  if (!free) {
    const { availableSlots } = await getAvailableSlots(doctor._id, date, doctor);
    return {
      error: `Slot **${slotTime}** is not available. Open slots: ${availableSlots.join(", ") || "none"}.`,
      availableSlots,
      doctorName: doctor.name,
    };
  }

  const patient = await ensurePatient(user);
  const appointment = await Appointment.create({
    user: user._id,
    patient: patient._id,
    doctor: doctor._id,
    department: doctor.department,
    date,
    slotTime,
    reason: `Booked via AI: ${question.slice(0, 120)}`,
    status: "pending",
    consultationType: /teleconsult|online|video/i.test(question) ? "teleconsultation" : "in-person",
  });

  await createNotification({
    user: user._id,
    title: "Appointment Booked",
    message: `Appointment with ${doctor.name} on ${date.toLocaleDateString()} at ${slotTime} — pending approval.`,
    type: "appointment",
    metadata: { appointmentId: appointment._id },
  });

  log?.step("appointment_booked", { id: appointment._id, doctor: doctor.name, slot: slotTime });

  return {
    _id: appointment._id,
    doctorName: doctor.name,
    doctorId: doctor._id,
    department: doctor.department,
    date: appointment.date,
    slotTime: appointment.slotTime,
    status: appointment.status,
  };
}

/** Offer slots without booking when doctor+date known but no slot specified */
async function offerSlots(doctor, date, log) {
  const { availableSlots } = await getAvailableSlots(doctor._id, date, doctor);
  if (!availableSlots.length) {
    return {
      error: `No open slots for **${doctor.name}** on ${date.toLocaleDateString()}. The doctor may be off that day or fully booked.`,
      doctorName: doctor.name,
    };
  }
  log?.step("slots_offered", { doctor: doctor.name, count: availableSlots.length });
  return {
    slotOffer: true,
    doctorId: doctor._id,
    doctorName: doctor.name,
    date: date.toISOString().slice(0, 10),
    slots: availableSlots,
    fee: doctor.consultationFee,
  };
}

export async function handleAppointmentAction(question, user, log, sessionStateIn = {}) {
  if (!user?._id) return { result: null, sessionState: mergeSessionState(sessionStateIn) };

  const sessionState = mergeSessionState(sessionStateIn);
  const q = question.toLowerCase();

  // Cancel — contextual or explicit
  if (isContextualCancel(question, sessionState) || /cancel\s+(my\s+)?appointment/i.test(q)) {
    try {
      const filter = { user: user._id, status: { $in: ["pending", "approved", "rescheduled"] } };
      if (sessionState.lastAppointmentId) filter._id = sessionState.lastAppointmentId;

      const appointment = await Appointment.findOne(filter).sort({ date: 1 }).populate("doctor", "name");
      if (!appointment) {
        return {
          result: { error: "No upcoming appointment found to cancel." },
          sessionState: { ...sessionState, pendingBooking: null },
        };
      }

      appointment.status = "cancelled";
      await appointment.save();
      log?.step("appointment_cancelled", { id: appointment._id });

      return {
        result: {
          _id: appointment._id,
          doctorName: appointment.doctor?.name,
          status: "cancelled",
          message: `Appointment with ${appointment.doctor?.name} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.slotTime} has been cancelled.`,
        },
        sessionState: { ...sessionState, pendingBooking: null, lastAppointmentId: null },
      };
    } catch (err) {
      log?.warn("appointment_cancel_failed", err.message);
      return { result: { error: "Could not cancel appointment. Visit the Appointments page." }, sessionState };
    }
  }

  // Slot selection from pending offer
  if (isSlotSelection(question, sessionState) && sessionState.pendingBooking) {
    const pb = sessionState.pendingBooking;
    const doctor = await Doctor.findById(pb.doctorId);
    if (!doctor) {
      return { result: { error: "Doctor no longer available." }, sessionState: { ...sessionState, pendingBooking: null } };
    }

    const date = parseAppointmentDate(pb.date);
    let slotTime = extractSlotFromText(question);
    const idx = extractSlotIndex(question);
    if (idx !== null && pb.offeredSlots?.[idx]) slotTime = pb.offeredSlots[idx];
    if (!slotTime && /^yes|confirm|book\s+it/i.test(q) && pb.offeredSlots?.[0]) slotTime = pb.offeredSlots[0];

    if (!slotTime) {
      return { result: { error: "Please specify which slot (e.g. 'Book the second slot' or '10:30 AM')." }, sessionState };
    }

    const booked = await bookSlot({ doctor, date, slotTime, user, question, log });
    if (booked.error) {
      return { result: booked, sessionState };
    }

    return {
      result: booked,
      sessionState: {
        ...sessionState,
        pendingBooking: null,
        lastAppointmentId: booked._id,
        lastDoctorId: doctor._id,
      },
    };
  }

  // New booking request
  const isBookingIntent =
    /book\s+(an?\s+)?appointment|schedule|appointment\s+with|reserve\s+a\s+slot/i.test(q) ||
    (/book\s+with/i.test(q) && /dr\.?/i.test(q));

  if (!isBookingIntent) {
    return { result: null, sessionState };
  }

  try {
    const doctorResult = await findDoctor(question, sessionState);
    if (!doctorResult) {
      return {
        result: { error: "No doctor found matching your request. Please specify a doctor name or specialty." },
        sessionState,
      };
    }

    if (doctorResult.multipleMatches) {
      return {
        result: {
          error: `Multiple doctors found in **${doctorResult.doctors[0].specialty}**. Please specify which doctor you would like to book with:\n\n` +
            doctorResult.doctors.map((d) => `- **${d.name}** (${d.specialty}) — Exp: ${d.experienceYears} yrs, Fee: ₹${d.consultationFee}`).join("\n") +
            `\n\nReply with: *\"Book with ${doctorResult.doctors[0].name}\"*`
        },
        sessionState,
      };
    }

    const doctor = doctorResult;

    const date = parseDateFromQuestion(question, sessionState);
    let slotTime = extractSlotFromText(question);

    // If specific slot requested — book directly
    if (slotTime) {
      const booked = await bookSlot({ doctor, date, slotTime, user, question, log });
      if (booked.error) {
        const offer = await offerSlots(doctor, date, log);
        if (offer.slotOffer) {
          return {
            result: { ...booked, slotOffer: offer },
            sessionState: {
              ...sessionState,
              pendingBooking: { doctorId: doctor._id, doctorName: doctor.name, date: offer.date, offeredSlots: offer.slots },
              lastDoctorId: doctor._id,
            },
          };
        }
        return { result: booked, sessionState: { ...sessionState, lastDoctorId: doctor._id } };
      }
      return {
        result: booked,
        sessionState: {
          ...sessionState,
          pendingBooking: null,
          lastAppointmentId: booked._id,
          lastDoctorId: doctor._id,
        },
      };
    }

    // No slot — offer available slots (multi-turn)
    const offer = await offerSlots(doctor, date, log);
    if (offer.error) {
      return { result: { error: offer.error }, sessionState: { ...sessionState, lastDoctorId: doctor._id } };
    }

    return {
      result: { slotOffer: offer },
      sessionState: {
        ...sessionState,
        pendingBooking: {
          doctorId: offer.doctorId,
          doctorName: offer.doctorName,
          date: offer.date,
          offeredSlots: offer.slots,
        },
        lastDoctorId: doctor._id,
      },
    };
  } catch (err) {
    log?.warn("appointment_booking_failed", err.message);
    return {
      result: { error: "Could not complete booking. Please use the Appointments page or call reception." },
      sessionState,
    };
  }
}
