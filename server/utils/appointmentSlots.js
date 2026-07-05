import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";

export const DEFAULT_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];

const ACTIVE_STATUSES = ["pending", "approved", "rescheduled"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseTimeToMinutes(time) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (m || 0);
}

function minutesToSlot(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function generateSlotsFromRange(startTime, endTime, interval = 30) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start === null || end === null || end <= start) return [];
  const slots = [];
  for (let t = start; t < end; t += interval) {
    slots.push(minutesToSlot(t));
  }
  return slots;
}

function dayMatches(scheduleDay, date) {
  const dayName = DAY_NAMES[date.getDay()].toLowerCase();
  const sd = (scheduleDay || "").toLowerCase();
  if (!sd) return false;
  if (sd === dayName) return true;
  if (sd.startsWith(dayName.slice(0, 3))) return true;
  // Mon-Fri style
  if (sd.includes("-")) {
    const [from, to] = sd.split("-").map((s) => s.trim().slice(0, 3));
    const idx = date.getDay();
    const days = DAY_NAMES.map((d) => d.slice(0, 3).toLowerCase());
    const fromIdx = days.indexOf(from);
    const toIdx = days.indexOf(to);
    if (fromIdx >= 0 && toIdx >= 0) return idx >= fromIdx && idx <= toIdx;
  }
  return false;
}

/** Slots from doctor.schedule for a given date; falls back to DEFAULT_SLOTS. */
export function getDoctorSlotsForDate(doctor, date) {
  const schedule = doctor?.schedule || [];
  if (!schedule.length) return [...DEFAULT_SLOTS];

  const matching = schedule.filter((s) => dayMatches(s.day, date));
  if (!matching.length) return [];

  const slotSet = new Set();
  for (const block of matching) {
    generateSlotsFromRange(block.startTime || "09:00", block.endTime || "17:00").forEach((s) => slotSet.add(s));
  }
  return [...slotSet].sort();
}

export function parseAppointmentDate(dateInput) {
  if (!dateInput) return new Date();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  }
  return new Date(dateInput);
}

export function dayRange(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function getBookedSlots(doctorId, date) {
  const { start, end } = dayRange(date);
  const booked = await Appointment.find({
    doctor: doctorId,
    date: { $gte: start, $lt: end },
    status: { $in: ACTIVE_STATUSES },
  }).select("slotTime");
  return booked.map((b) => b.slotTime).filter(Boolean);
}

export async function getAvailableSlots(doctorId, date, doctorDoc = null) {
  const doctor = doctorDoc || (await Doctor.findById(doctorId).lean());
  const allSlots = getDoctorSlotsForDate(doctor, date);
  const bookedSlots = await getBookedSlots(doctorId, date);
  const availableSlots = allSlots.filter((s) => !bookedSlots.includes(s));
  return { availableSlots, bookedSlots, allSlots, doctor };
}

export async function isSlotAvailable(doctorId, date, slotTime, doctorDoc = null) {
  const { availableSlots } = await getAvailableSlots(doctorId, date, doctorDoc);
  return availableSlots.includes(slotTime);
}

export function extractSlotFromText(text) {
  const match = text.match(/\b(\d{1,2})\s*(?::|\.)\s*(\d{2})\s*(am|pm)?\b/i)
    || text.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const minutes = match[2] && /^\d{2}$/.test(match[2]) ? match[2] : "00";
  const meridiem = (match[3] || (match[2] && !/^\d{2}$/.test(match[2]) ? match[2] : "") || "").toLowerCase();
  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  const slot = `${String(hour).padStart(2, "0")}:${minutes}`;
  return /^\d{2}:\d{2}$/.test(slot) ? slot : null;
}
